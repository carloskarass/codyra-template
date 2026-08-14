import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpBackend } from '@angular/common/http';
import { Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { Observable, of, lastValueFrom, from } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CurrentUser,
  PrivateCommunityRef,
  MeResponse,
  MyPermissionsResponse,
} from '../common/interfaces/auth.interface';
import { KeycloakAuthService } from './keycloak-auth.service';
import { Role } from '../shared/auth/role.enum';

const MOCK_SESSION_KEY = 'demo-app.mock-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUser = signal<CurrentUser | null>(null);
  readonly currentUser = computed(() => this._currentUser());
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly userRole = computed(() => this._currentUser()?.role ?? null);

  private _boundPrivateCommunity = signal<PrivateCommunityRef | null>(null);
  // The bound privada for every role except SuperAdmin (always null for
  // SuperAdmin — it has no fixed privada; see `isSuperAdmin` below).
  readonly boundPrivateCommunity = computed(() => this._boundPrivateCommunity());
  // Multi-tenant "privadas" Slice 4: the ONE cross-tenant role (design #520
  // A7/A9, decision #515). Consumed by `auth.interceptor.ts` to decide
  // whether to attach `X-Community-Id`.
  readonly isSuperAdmin = computed(() => this._currentUser()?.role === Role.SuperAdmin);

  // Resource-based authorization (F11). Holds the resolved (action, resource)
  // grants fetched from `GET /authorization/me/permissions`. SuperAdmin keeps
  // this empty (the backend short-circuits to `[]` as an explicit marker) —
  // `can()` short-circuits to `true` for SuperAdmin instead.
  private _permissions = signal<Set<string> | null>(null);
  readonly permissionsLoaded = computed(() => this._permissions() !== null);
  readonly permissions = computed(() => {
    const set = this._permissions();
    return set ? Array.from(set) : [];
  });

  // httpDirect bypasses the auth interceptor (no refresh-on-401):
  // - `logout()` must not trigger refresh/retry.
  private httpDirect: HttpClient;
  private refreshPromise: Promise<void> | null = null;
  private bootstrapPromise: Promise<void> | null = null;

  constructor(
    private http: HttpClient,
    private router: Router,
    httpBackend: HttpBackend,
    private keycloak: KeycloakAuthService,
  ) {
    this.httpDirect = new HttpClient(httpBackend as HttpBackend);
  }

  /**
   * Hydrates the app session from a freshly decoded Keycloak profile. Sets
   * the CurrentUser signals from the token (sub/email/role) and resolves the
   * bound privada from the authoritative backend via GET /auth/me (Bearer is
   * attached by the interceptor). The frontend deliberately does NOT re-derive
   * the privada — the backend is the source of truth for private/tenancy
   * (decision: PKCE-in-spa + decode+me).
   */
  private async hydrateFromToken(sub: string, email: string, role: string): Promise<void> {
    this._currentUser.set({ sub, email, role });
    this._boundPrivateCommunity.set(null);
    this._permissions.set(null);

    try {
      const me = await lastValueFrom(
        this.http.get<MeResponse>(`${environment.apiUrl}/auth/me`),
      );
      this._boundPrivateCommunity.set(me.privateCommunity ?? null);
    } catch {
      // /auth/me is best-effort for the privada; currentUser is already set.
    }
  }

  /**
   * Session restore for guards / app bootstrap. Priority:
   *   1. A PKCE callback in the URL -> complete it (exchange code for tokens)
   *      and hydrate.
   *   2. A Keycloak access token in memory -> ensureValidToken() then hydrate
   *      via /auth/me.
   *   3. Otherwise resolves without a session (caller decides / redirects to
   *      Keycloak).
   */
  enterLocalSession(role: Role = Role.Administrator): void {
    const user: CurrentUser = {
      sub: 'local-demo',
      email: 'demo@localhost',
      role,
    };
    sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user));
    this.applyMockUser(user);
  }

  private applyMockUser(user: CurrentUser): void {
    this._currentUser.set(user);
    this._boundPrivateCommunity.set({
      id: 'demo',
      code: 'DEMO',
      name: 'Demo-App',
    });
    this._permissions.set(
      new Set(['manage:items', 'read:items', 'create:items', 'update:items', 'delete:items']),
    );
  }

  private restoreMockSession(): boolean {
    try {
      const raw = sessionStorage.getItem(MOCK_SESSION_KEY);
      if (!raw) return false;
      const user = JSON.parse(raw) as CurrentUser;
      if (!user?.sub || !user?.role) return false;
      this.applyMockUser(user);
      return true;
    } catch {
      sessionStorage.removeItem(MOCK_SESSION_KEY);
      return false;
    }
  }

  private async restoreSessionInternal(): Promise<void> {
    if (this._currentUser()) return;
    if (environment.mockAuth) {
      this.restoreMockSession();
      return;
    }

    if (this.keycloak.hasCallbackParams()) {
      const profile = await this.keycloak.completeCallback();
      await this.hydrateFromToken(profile.sub, profile.email, profile.roles[0] ?? '');
      return;
    }

    // Cold reload / deep-link: tokens live only in memory, so after a reload
    // there is no session here. Try silent check-sso (hidden iframe, prompt=none)
    // to restore an existing Keycloak SSO session WITHOUT a full-page redirect
    // — a redirect would land on `/` and lose the typed URL. Only do this when
    // we know there is no in-memory session; otherwise skip straight to hydrate.
    if (!this.keycloak.isAuthenticated) {
      const profile = await this.keycloak.silentCheckSso();
      if (profile) {
        await this.hydrateFromToken(profile.sub, profile.email, profile.roles[0] ?? '');
        return;
      }
      // No SSO session -> resolve without a session (guard redirects to Keycloak).
      this.keycloak.clear();
      return;
    }
    await this.keycloak.ensureValidToken();
    if (!this.keycloak.isAuthenticated) return;

    try {
      const me = await lastValueFrom(
        this.http.get<MeResponse>(`${environment.apiUrl}/auth/me`),
      );
      this._currentUser.set({ sub: me.sub, email: me.email, role: me.role });
      this._boundPrivateCommunity.set(me.privateCommunity ?? null);
      this._permissions.set(null);
    } catch {
      // No /auth/me -> drop the in-memory session so the guard redirects to
      // Keycloak.
      this.keycloak.clear();
      this._currentUser.set(null);
      this._boundPrivateCommunity.set(null);
    }
  }

  restoreSession(): Observable<void> {
    if (this._currentUser()) return of(undefined);
    return from(this.restoreSessionInternal());
  }

  // Promise flavor of restoreSession for async guards/initializers; coalesces
  // concurrent callers into a single flight.
  bootstrap(): Promise<void> {
    if (this._currentUser()) return Promise.resolve();
    if (this.bootstrapPromise) return this.bootstrapPromise;
    this.bootstrapPromise = this.restoreSessionInternal();
    this.bootstrapPromise.finally(() => {
      this.bootstrapPromise = null;
    });
    return this.bootstrapPromise;
  }

  private permissionsPromise: Promise<void> | null = null;

  // Request our full resolved (action, resource) grant set from the backend
  // (F11). Coalesces concurrent callers. SuperAdmin short-circuits to an empty
  // grant set without any request. Failure is non-fatal: leaves `_permissions`
  // empty so UI degrades to hide (fail closed).
  loadPermissions(): Promise<void> {
    if (environment.mockAuth) {
      this._permissions.set(
        this._permissions() ??
          new Set(['manage:items', 'read:items', 'create:items', 'update:items', 'delete:items']),
      );
      return Promise.resolve();
    }
    if (this.isSuperAdmin()) {
      this._permissions.set(this._permissions() ?? new Set());
      return Promise.resolve();
    }
    if (this.permissionsLoaded()) return Promise.resolve();
    if (this.permissionsPromise) return this.permissionsPromise;
    this.permissionsPromise = lastValueFrom(
      this.http
        .get<MyPermissionsResponse>(`${environment.apiUrl}/authorization/me/permissions`)
        .pipe(
          map((res) => {
            this._permissions.set(
              new Set(res.permissions.map((g) => `${g.action}:${g.resource}`)),
            );
          }),
        ),
    ).catch(() => {
      this._permissions.set(new Set());
    }).finally(() => {
      this.permissionsPromise = null;
    });
    return this.permissionsPromise;
  }

  // Resource-based authorization predicate (F11): true when the current user
  // holds the given (action, resource) pair, or when they are a SuperAdmin
  // (the structural escape hatch). Degrades to false before permissions load.
  can(action: string, resource: string): boolean {
    if (this.isSuperAdmin()) return true;
    const set = this._permissions();
    if (!set) return false;
    return set.has(`${action}:${resource}`);
  }

  logout(): void {
    this._currentUser.set(null);
    this._boundPrivateCommunity.set(null);
    this._permissions.set(null);
    if (environment.mockAuth) {
      sessionStorage.removeItem(MOCK_SESSION_KEY);
      void this.router.navigate(['/login']);
      return;
    }
    this.keycloak.logoutRedirect(environment.keycloak.redirectUri);
  }

  // Clears local session state WITHOUT contacting Keycloak. Used by the auth
  // interceptor when a refresh fails mid-request (it then redirects to
  // Keycloak itself). Also available for explicit local-only sign-out.
  clearLocal(): void {
    this.keycloak.clear();
    sessionStorage.removeItem(MOCK_SESSION_KEY);
    this._currentUser.set(null);
    this._boundPrivateCommunity.set(null);
    this._permissions.set(null);
  }
}
