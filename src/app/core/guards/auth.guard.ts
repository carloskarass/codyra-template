import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { KeycloakAuthService } from '../../services/keycloak-auth.service';
import { Router } from '@angular/router';
import { returnUriFor } from '../../shared/auth/return-uri';
import { environment } from '../../../environments/environment';

// Keycloak PKCE model (Option A): the guard can't read a localStorage token,
// so on a cold navigation it first restores the session (bootstrap()): a PKCE
// callback in the URL is completed (code exchange), otherwise any in-memory
// Keycloak token is validated and /auth/me is hydrated. With no session at
// all it starts a fresh login by redirecting to Keycloak.
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const keycloak = inject(KeycloakAuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    try {
      await auth.bootstrap();
    } catch {
      // no session -> handled below
    }
  }
  if (!auth.isAuthenticated() && environment.mockAuth) {
    return router.createUrlTree(['/login']);
  }
  if (!auth.isAuthenticated()) {
    // Redirect to Keycloak to start Authorization Code + PKCE. The callback
    // returns to the app root (/) where this guard runs again; bootstrap()
    // completes the code exchange before we re-check the session.
    //
    // When the user reached this guard on a deep link but their SSO session was
    // already expired (silent restore returned null), replay that URL as
    // Keycloak's redirect_uri so that after re-login they land back on the route
    // they asked for instead of the root. completeCallback() strips the
    // code+state query but keeps the pathname, so the target route survives the
    // exchange. OIDC requires an absolute redirect_uri (relative paths are
    // rejected); the SPA client's redirectUris are path wildcards («/*»), which
    // allows the deep link. We only send the deep link when it is not the bare
    // root; otherwise fall back to the configured root redirectUri.
    //
    // Block the SPA navigation (return false) instead of returning a UrlTree
    // to '/': startLogin() already issues a full-page location.assign to
    // Keycloak, and returning a competing Angular navigation on the same URL
    // re-triggers this guard (onSameUrlNavigation:'reload') → it redraws a
    // fresh state and aborts the in-flight KC redirect → redirect loop.
    //
    // `returnUriFor` (not a raw origin+pathname+search concat) because the
    // app's own URL keeps the OIDC callback params after a deep-link login: the
    // router re-writes the URL from its UrlTree AFTER completeCallback() already
    // stripped them, so `?code=`/`?state=` are back in the address bar. Sending
    // that consumed, single-use code out as part of the next redirect_uri makes
    // Keycloak return it APPENDED alongside the fresh one, and
    // `URLSearchParams.get('code')` then reads the stale one first — an exchange
    // that can never succeed. Filtering them keeps the redirect_uri idempotent.
    const redirectUri =
      window.location.pathname.length > 1
        ? returnUriFor(window.location)
        : environment.keycloak.redirectUri;
    void keycloak.startLogin(redirectUri);
    return false;
  }
  // Prefetch the user's resolved grants so directives/guards reading
  // `auth.can()` don't flash-hide on the first screen. Non-fatal on failure
  // (UI degrades to hide); the backend remains the enforcement boundary.
  await auth.loadPermissions();
  return true;
};
