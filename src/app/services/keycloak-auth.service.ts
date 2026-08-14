import { Injectable, InjectionToken, Inject } from '@angular/core';
import { environment } from '../../environments/environment';

// Injectable seam for the browser `window.location`. Injecting it instead of
// reading `window.location` directly lets specs install a spy without touching
// Karma's page location (which Karma watches and reports as a "full page
// reload"). Defaults to the real browser location.
export const KEYCLOAK_LOCATION = new InjectionToken<Location>(
  'Keycloak location seam',
  {
    providedIn: 'root',
    factory: () => window.location,
  },
);

// Keycloak OpenID Connect (Authorization Code + PKCE, S256) client for the
// SPA (design: PKCE-in-spa, confirmed Option A). This service owns the
// PKCE handshake and the in-memory token store ONLY; it does not know
// anything about CurrentUser/roles — AuthService maps the decoded token to
// the app's session model and calls GET /auth/me to hydrate the bound
// privada. Access/refresh tokens live in memory (never localStorage) and
// are attached by auth.interceptor.ts as `Authorization: Bearer`.
//
// All token-endpoint calls use `fetch` against the real Keycloak URL (a
// different origin than the `/api` proxy), so the auth interceptor never
// sees or mangles them.

interface KeycloakTokenSet {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  // Present because every /auth request asks for the `openid` scope. Kept only
  // to be replayed as `id_token_hint` on logout (see logoutRedirect).
  id_token?: string;
}

export interface KeycloakUserProfile {
  sub: string;
  email: string;
  roles: string[];
}

// The structural client roles declared in kairaccess-realm.json, the same
// list the backend filters for in jwt.strategy.ts mapKeycloakPayload().
const STRUCTURAL_ROLES = new Set([
  'Administrator',
  'Watchman',
  'Accountant',
  'Committee',
  'Resident',
  'User',
  'SuperAdmin',
]);

const PKCE_VERIFIER_KEY = 'codyra.pkce.verifier';
const PKCE_STATE_KEY = 'codyra.pkce.state';
// The `redirect_uri` sent on the /auth request, kept so the code-to-token
// exchange can replay THE SAME STRING. OAuth 2.0 §4.1.3 requires the two to be
// identical, and Keycloak enforces it byte-for-byte. This is not redundant with
// the configured redirectUri: startLogin() is called with a deep link whenever
// the user was on a route other than the root, so the value that must go out on
// the exchange is only known at the time the login started. Deriving it back
// from the callback URL is not equivalent either — the callback carries
// Keycloak's own added `code`/`state`/`session_state` params, so any
// reconstruction has to guess which part of the query was originally ours.
const PKCE_REDIRECT_URI_KEY = 'codyra.pkce.redirect_uri';

// How long to wait for the silent check-sso iframe to answer before giving up
// and treating the user as not signed in (falling back to a real login). Tuned
// to allow a slow Keycloak round-trip while never stalling the guard.
const SILENT_CHECK_SSO_TIMEOUT_MS = 3000;

@Injectable({ providedIn: 'root' })
export class KeycloakAuthService {
  private accessToken: string | null = null;

  constructor(@Inject(KEYCLOAK_LOCATION) private readonly location: Location) {}
  private refreshToken: string | null = null;
  private idToken: string | null = null;
  private accessTokenExpiresAt: number | null = null;
  private refreshPromise: Promise<string> | null = null;

  private get realmUrl(): string {
    return `${environment.keycloak.url}/realms/${environment.keycloak.realm}`;
  }

  get isAuthenticated(): boolean {
    return this.accessToken !== null;
  }

  get token(): string | null {
    if (this.accessToken && this.accessTokenExpiresAt !== null) {
      const now = Math.floor(Date.now() / 1000);
      if (now >= this.accessTokenExpiresAt) {
        // Expired in-memory token: do not hand it out. A caller that needs a
        // live token must call ensureValidToken() (which refreshes) first.
        return null;
      }
    }
    return this.accessToken;
  }

  private randomBase64Url(bytes: number): string {
    const buf = new Uint8Array(bytes);
    crypto.getRandomValues(buf);
    return this.base64UrlEncode(buf);
  }

  // Uint8Array -> base64url (RFC 7515 §4.1). Standard JWT/base64url alphabet.
  private base64UrlEncode(buf: Uint8Array): string {
    let bin = '';
    for (let i = 0; i < buf.length; i++) {
      bin += String.fromCharCode(buf[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  private async sha256Base64Url(input: string): Promise<string> {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return this.base64UrlEncode(new Uint8Array(digest));
  }

  /**
   * Starts the Authorization Code + PKCE login: stores the code_verifier and
   * a random state in sessionStorage, then redirects the browser to Keycloak.
   *
   * @param redirectUri Where Keycloak returns the authorization code. Defaults
   *   to the app root (environment.keycloak.redirectUri). When a user typed a
   *   deep link and their SSO session was already expired, the guard passes the
   *   original location so that, after re-login, Keycloak returns to the URL
   *   they wanted instead of dumping them on the root. Must be a URL allowed by
   *   the client's redirectUris (the SPA client uses a path wildcard «/*»).
   */
  async startLogin(
    redirectUri: string = environment.keycloak.redirectUri,
  ): Promise<void> {
    const verifier = this.randomBase64Url(64);
    const state = this.randomBase64Url(32);
    sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
    sessionStorage.setItem(PKCE_STATE_KEY, state);
    sessionStorage.setItem(PKCE_REDIRECT_URI_KEY, redirectUri);

    const authUrl =
      this.realmUrl +
      '/protocol/openid-connect/auth?' +
      new URLSearchParams({
        response_type: 'code',
        client_id: environment.keycloak.clientId,
        redirect_uri: redirectUri,
        scope: 'openid',
        code_challenge_method: 'S256',
        code_challenge: await this.sha256Base64Url(verifier),
        state,
      }).toString();

    this.location.assign(authUrl);
  }

  /**
   * Detects whether the current URL is a PKCE callback (has `code` +
   * `state`). Returns true without consuming anything.
   */
  hasCallbackParams(urlSerialized = this.location.search): boolean {
    const params = new URLSearchParams(urlSerialized);
    return params.has('code') && params.has('state');
  }

  /**
   * Completes a PKCE callback: verifies `state`, exchanges `code` for tokens
   * at the Keycloak token endpoint, clears callback params+state, and stores
   * the tokens in memory. Returns the decoded user profile (sub/email/roles
   * derived from resource_access.clientId.roles — mirrors the backend's
   * mapKeycloakPayload). Synchronously re-writes the URL without the query
   * string so reloading the app lands on a clean route.
   */
  async completeCallback(urlSerialized = this.location.search): Promise<KeycloakUserProfile> {
    const params = new URLSearchParams(urlSerialized);
    const state = params.get('state') ?? '';
    const expectedState = sessionStorage.getItem(PKCE_STATE_KEY);
    const verifier = sessionStorage.getItem(PKCE_VERIFIER_KEY);
    // The exact `redirect_uri` startLogin() sent. Falling back to the configured
    // root keeps a callback that somehow lost its sessionStorage entry behaving
    // exactly as it did before this value was recorded.
    const requestedRedirectUri =
      sessionStorage.getItem(PKCE_REDIRECT_URI_KEY) ?? environment.keycloak.redirectUri;
    const code = params.get('code');

    sessionStorage.removeItem(PKCE_STATE_KEY);
    sessionStorage.removeItem(PKCE_VERIFIER_KEY);
    sessionStorage.removeItem(PKCE_REDIRECT_URI_KEY);

    // Also strip the query string now so the SPA route (/) is clean once we
    // navigate away — regardless of whether the token call succeeds below.
    this.stripCallbackQuery();

    if (!state || state !== expectedState) {
      throw new Error('PKCE state mismatch — possible CSRF');
    }
    if (!code || !verifier) {
      throw new Error('Missing authorization code or verifier');
    }

    const tokenSet = await this.exchangeCode(code, verifier, requestedRedirectUri);
    this.storeTokenSet(tokenSet);

    // Hydrate the cached refresh token/expiry used by refresh-on-401. The
    // profile decode happens against the access token we just received.
    const profile = this.decodeProfile(tokenSet.access_token);
    return profile;
  }

  /**
   * Silent check-sso session restore (deep-link / reload fix). When a reload
   * loses the in-memory tokens (tokens live ONLY in memory), this loads Keycloak
   * in a hidden same-origin iframe with `prompt=none`. If a Keycloak SSO session
   * cookie exists, Keycloak redirects the iframe back to
   * `silentCheckSsoRedirectUri` with a fresh `code`; the relay page posts that
   * URL back, we complete the PKCE exchange in the top frame, and the app keeps
   * the typed route (no full-page redirect to Keycloak that would bounce to `/`).
   *
   * Resolves with the decoded profile if a session was restored, or `null` if
   * there is no SSO session (the caller then falls back to a real login). Rejects
   * on timeout so a hung/blocked iframe never stalls the guard forever.
   */
  async silentCheckSso(): Promise<KeycloakUserProfile | null> {
    // Fresh verifier + state for this silent attempt; validated on the reply.
    const verifier = this.randomBase64Url(64);
    const state = this.randomBase64Url(32);
    sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
    sessionStorage.setItem(PKCE_STATE_KEY, state);

    const codeChallenge = await this.sha256Base64Url(verifier);
    const appOrigin = this.location.origin;
    const iframe = document.createElement('iframe');

    const authUrl =
      this.realmUrl +
      '/protocol/openid-connect/auth?' +
      new URLSearchParams({
        response_type: 'code',
        client_id: environment.keycloak.clientId,
        redirect_uri: environment.keycloak.silentCheckSsoRedirectUri,
        scope: 'openid',
        prompt: 'none',
        code_challenge_method: 'S256',
        code_challenge: codeChallenge,
        state,
      }).toString();

    return new Promise<KeycloakUserProfile | null>((resolve) => {
      const cleanup = () => {
        window.removeEventListener('message', onMessage);
        window.clearTimeout(timeoutId);
        iframe.remove();
      };

      const onMessage = (event: MessageEvent) => {
        if (event.origin !== appOrigin) return;
        const data = event.data as { kairos?: { silentCheckSso: boolean }; url?: unknown };
        if (!data || !data.kairos?.silentCheckSso || typeof data.url !== 'string') return;

        cleanup();
        this.redeemSilentCode(data.url)
          .then((profile) => resolve(profile))
          .catch(() => resolve(null)); // invalid state/code -> treat as no session
      };

      const timeoutId = window.setTimeout(() => {
        cleanup();
        resolve(null); // no SSO session answered within the window
      }, SILENT_CHECK_SSO_TIMEOUT_MS);

      window.addEventListener('message', onMessage);
      iframe.setAttribute('src', authUrl);
      iframe.setAttribute('aria-hidden', 'true');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);
    });
  }

  // Completes a PKCE code exchange for a silent check-sso reply WITHOUT touching
  // the top-frame location (never strips query/params of the app page). Validates
  // the returned `state` and reuses the verifier stored during silentCheckSso().
  private async redeemSilentCode(urlString: string): Promise<KeycloakUserProfile> {
    const params = new URLSearchParams(urlString.includes('?') ? urlString.split('?')[1] ?? '' : '');
    const state = params.get('state') ?? '';
    const expectedState = sessionStorage.getItem(PKCE_STATE_KEY);
    const verifier = sessionStorage.getItem(PKCE_VERIFIER_KEY);
    const code = params.get('code');

    sessionStorage.removeItem(PKCE_STATE_KEY);
    sessionStorage.removeItem(PKCE_VERIFIER_KEY);

    if (!state || state !== expectedState || !code || !verifier) {
      throw new Error('PKCE state mismatch in silent exchange');
    }

    // The token-exchange `redirect_uri` MUST match the `redirect_uri` used in
    // the /auth request that produced this code. The silent iframe requested
    // silentCheckSsoRedirectUri (NOT the normal redirectUri), so the exchange
    // must send the same value or Keycloak rejects it with a redirect_uri
    // mismatch.
    const tokenSet = await this.exchangeCode(code, verifier, environment.keycloak.silentCheckSsoRedirectUri);
    this.storeTokenSet(tokenSet);
    return this.decodeProfile(tokenSet.access_token);
  }

  private stripCallbackQuery(): void {
    try {
      const url = new URL(this.location.href);
      if (!url.search) return;
      const next = url.origin + url.pathname;
      window.history.replaceState({}, '', next);
    } catch {
      // ignore — best-effort URL cleanup
    }
  }

  private async exchangeCode(
    code: string,
    verifier: string,
    redirectUri: string = environment.keycloak.redirectUri,
  ): Promise<KeycloakTokenSet> {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: environment.keycloak.clientId,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    });
    return this.postTokenEndpoint(body);
  }

  private storeTokenSet(set: KeycloakTokenSet): void {
    this.accessToken = set.access_token;
    this.refreshToken = set.refresh_token;
    // Deliberately NOT `?? this.idToken`: a token set without an id_token means
    // we no longer hold a fresh one, and replaying a stale hint makes Keycloak
    // reject the logout with 400 (see logoutRedirect). Dropping it degrades to
    // the logout-confirmation screen, which is the safe failure.
    this.idToken = set.id_token ?? null;
    this.accessTokenExpiresAt = Math.floor(Date.now() / 1000) + set.expires_in;
  }

  /**
   * Returns a live access token, refreshing first if the current one is
   * missing or expired. Coalesces concurrent callers into a single refresh.
   * Throws if there is no refresh token (must go back to Keycloak).
   */
  async ensureValidToken(): Promise<string> {
    const current = this.token;
    if (current) return current;

    const refresh = this.refreshToken;
    if (!refresh) throw new Error('No session');

    if (this.refreshPromise) return this.refreshPromise;
    this.refreshPromise = this.refresh(refresh)
      .then((updated) => {
        this.storeTokenSet(updated);
        return updated.access_token;
      })
      .finally(() => {
        this.refreshPromise = null;
      });
    return this.refreshPromise;
  }

  private refresh(refreshToken: string): Promise<KeycloakTokenSet> {
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: environment.keycloak.clientId,
      refresh_token: refreshToken,
    });
    return this.postTokenEndpoint(body);
  }

  private async postTokenEndpoint(
    body: URLSearchParams,
  ): Promise<KeycloakTokenSet> {
    const res = await fetch(`${this.realmUrl}/protocol/openid-connect/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!res.ok) {
      throw new Error(`Keycloak token request failed: ${res.status}`);
    }
    return (await res.json()) as KeycloakTokenSet;
  }

  private decodeProfile(token: string): KeycloakUserProfile {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token');
    const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(decodeURIComponent(escape(json))) as {
      sub?: string;
      email?: string;
      resource_access?: Record<
        string,
        { roles?: string[] } | string[] | undefined
      >;
      realm_access?: { roles?: string[] };
    };

    // Keycloak's `roles` client scope emits a FLAT array for the client entry
    // (`resource_access.<clientId> = ["Administrator", ...]`), while an
    // audience-based mapper emits `{ roles: [...] }`. Handle both shapes.
    const entry = payload.resource_access?.[environment.keycloak.clientId];
    const clientRoles = Array.isArray(entry) ? entry : entry?.roles ?? [];
    const realmRoles = payload.realm_access?.roles ?? [];
    const allRoles = clientRoles.length > 0 ? clientRoles : realmRoles;
    const roles = allRoles.filter((r) => STRUCTURAL_ROLES.has(r));

    return {
      sub: payload.sub ?? '',
      email: payload.email ?? '',
      roles,
    };
  }

  /**
   * Clears the in-memory session. Does NOT contact Keycloak; the caller
   * decides whether to also hit the Keycloak end-session endpoint.
   */
  clear(): void {
    this.accessToken = null;
    this.refreshToken = null;
    this.idToken = null;
    this.accessTokenExpiresAt = null;
    sessionStorage.removeItem(PKCE_VERIFIER_KEY);
    sessionStorage.removeItem(PKCE_STATE_KEY);
    sessionStorage.removeItem(PKCE_REDIRECT_URI_KEY);
  }

  /**
   * Ends the Keycloak SSO session (OIDC RP-initiated logout) and returns the
   * browser to `redirectUri`. Also wipes the in-memory session — callers must
   * NOT clear() first, or the id_token_hint below is gone before we can use it.
   *
   * Parameter choice matters here (verified against Keycloak 26, realm
   * `kairaccess`):
   * - The legacy `redirect_uri` parameter was dropped from the end-session
   *   endpoint in Keycloak 18+. Sending it yields `200 OK` with the "Signed
   *   out" page and the user never comes back to the app.
   * - `post_logout_redirect_uri` + `client_id` yields `302` to the app.
   *   Keycloak validates the URI against the client's post-logout list, which
   *   defaults to its `redirectUris`.
   * - `id_token_hint` is what skips Keycloak's logout-confirmation screen, but
   *   a hint Keycloak cannot validate is answered with `400 Bad Request
   *   (invalid id_token_hint)`. So it only goes out while the token set is
   *   still live; otherwise we degrade to the confirmation screen, which still
   *   redirects afterwards.
   */
  logoutRedirect(redirectUri: string): void {
    const params = new URLSearchParams({
      client_id: environment.keycloak.clientId,
      post_logout_redirect_uri: redirectUri,
    });
    // `this.token` is null once the access token expired; the id_token shares
    // that lifespan, so it doubles as the freshness check for the hint.
    if (this.idToken && this.token !== null) {
      params.set('id_token_hint', this.idToken);
    }

    this.clear();
    this.location.assign(
      `${this.realmUrl}/protocol/openid-connect/logout?${params.toString()}`,
    );
  }
}
