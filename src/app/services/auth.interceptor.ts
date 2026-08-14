import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse, HttpEvent } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError, from, timer, of } from 'rxjs';
import { catchError, switchMap, retryWhen, mergeMap, race, mapTo } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { KeycloakAuthService, KEYCLOAK_LOCATION } from './keycloak-auth.service';
import { ProjectContextService } from './project-context.service';
import { PrivateCommunityRef } from '../common/interfaces/auth.interface';
import { ForbiddenError } from '../shared/errors/forbidden.error';
import { returnUriFor } from '../shared/auth/return-uri';
import { environment } from '../../environments/environment';

// SuperAdmin's active project is resolved asynchronously by the backend
// (`GET /private-community` in `ProjectContextService.loadSuperAdminProjects`).
// If a per-tenant request fires before that resolves, there is no
// X-Community-Id yet and the backend answers in tenant-less bypass mode — the
// screen renders "not the selected tenant's" data and never re-queries. This
// is the exact data-loss bug reported for the /superadmin flow. `whenReady()`
// holds such requests until the active project is decided (with a hard timeout
// so a dead backend never hangs a request forever).
const ACTIVE_PROJECT_WAIT_MS = 2000;

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  if (environment.mockAuth) {
    return next(req);
  }
  const auth = inject(AuthService);
  const keycloak = inject(KeycloakAuthService);
  // Same injectable seam KeycloakAuthService uses, so the expiry redirect below
  // can read the route the user is standing on without specs having to navigate
  // the Karma page.
  const location = inject(KEYCLOAK_LOCATION);
  // SEAM (sdd/multi-tenant-privadas Slice 4, WU-F2): only SuperAdmin ever
  // gets an X-Community-Id header — bound roles' privada is enforced
  // server-side via the JWT `pcid` claim and must NOT be overridable from
  // the client (design #519 hybrid transport decision).
  const projectContext = inject(ProjectContextService);

  const isRefreshEndpoint = req.url.includes('/auth/refresh');
  // The project-bootstrap endpoint itself must NOT be deferred — it is what
  // resolves `whenReady()`, so waiting on it would deadlock.
  const isProjectBootstrapEndpoint = req.url.includes('/private-community');
  // Only attach a Bearer header to our own `/api` calls (never to Keycloak's
  // cross-origin endpoints, which use their own auth).
  const isApiRequest = req.url.startsWith(environment.apiUrl);

  const attachAuthHeaders = (): HttpRequest<unknown> => {
    const headers: Record<string, string> = {};
    const token = keycloak.token;
    if (isApiRequest && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (!isRefreshEndpoint && auth.isSuperAdmin()) {
      const activeCommunityId = projectContext.getActiveProject()?.id;
      if (activeCommunityId) {
        headers['X-Community-Id'] = activeCommunityId;
      }
    }
    return Object.keys(headers).length > 0 ? req.clone({ setHeaders: headers }) : req;
  };

  // Helper: retry on network/5xx errors with exponential backoff (max 3 attempts)
  const withRetry = (source$: Observable<HttpEvent<unknown>>) =>
    source$.pipe(
      retryWhen((errors) =>
        errors.pipe(
          mergeMap((err: unknown, i: number) => {
            const attempt = i + 1;
            const status = (err as unknown as { status?: number })?.status ?? null;
            // retry for network errors or 5xx
            if (attempt > 3) return throwError(() => err);
            if (!err || (typeof status === 'number' && (status >= 500 || status === 0))) {
              const backoff = Math.pow(2, attempt) * 100; // 200ms, 400ms, 800ms
              return timer(backoff);
            }
            return throwError(() => err);
          }),
        ),
      ),
    );

  // For a SuperAdmin hitting a tenant-scoped endpoint, hold the request until
  // the active project is resolved (or the timeout elapses).
  const needWait = !isRefreshEndpoint && !isProjectBootstrapEndpoint && auth.isSuperAdmin();
  const waitForReady$: Observable<PrivateCommunityRef | null> = needWait
    ? from(projectContext.whenReady()).pipe(race(timer(ACTIVE_PROJECT_WAIT_MS).pipe(mapTo(null))))
    : of(null);

  return waitForReady$.pipe(
    switchMap(() => {
      const authReq = attachAuthHeaders();
      return withRetry(next(authReq)).pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status === 401 && isApiRequest && !req.headers.has('x-retried')) {
            // Bearer expired/missing -> refresh the Keycloak token, then retry
            // the original request once with the fresh token.
            return from(keycloak.ensureValidToken()).pipe(
              switchMap(() => {
                const retried = attachAuthHeaders().clone({ setHeaders: { 'x-retried': '1' } });
                return withRetry(next(retried)).pipe(
                  catchError((retryErr: HttpErrorResponse) => {
                    if (req.method === 'GET' && retryErr.status === 403) {
                      return throwError(() => new ForbiddenError(retryErr));
                    }
                    return throwError(() => retryErr);
                  }),
                );
              }),
              catchError((e) => {
                if (e instanceof ForbiddenError) {
                  return throwError(() => e);
                }
                // Refresh failed (expired/revoked refresh token or no session)
                // — wipe the local session and redirect to Keycloak. Re-emit
                // the original 401 so callers observe a real auth error.
                //
                // Clearing BEFORE logoutRedirect() is intentional here (unlike
                // AuthService.logout()): the tokens are already dead, so the
                // id_token must not be replayed as an id_token_hint — Keycloak
                // answers 400 to a hint it cannot validate. Dropping it means
                // the user may see the logout-confirmation screen, which is the
                // right tradeoff for an already-broken session.
                keycloak.clear();
                auth.clearLocal();
                //
                // Come back to the route the user was ON, not the bare origin.
                // This is an INVOLUNTARY logout — the user did not ask to leave
                // the screen they were reading, so sending them to
                // `environment.keycloak.redirectUri` made them re-authenticate
                // and land on their role's home screen, silently losing the page
                // they had open. (An explicit user-initiated logout is the
                // opposite case and correctly keeps the bare origin — see
                // AuthService.logout().) `returnUriFor` filters the OIDC callback
                // params, without which a consumed single-use `code` still
                // sitting in the URL would be replayed and could never be
                // exchanged.
                keycloak.logoutRedirect(returnUriFor(location));
                return throwError(() => err);
              }),
            );
          }
          // GET 403 = the current role may not READ this resource.
          if (req.method === 'GET' && err.status === 403) {
            return throwError(() => new ForbiddenError(err));
          }
          return throwError(() => err);
        }),
      );
    }),
  );
};

