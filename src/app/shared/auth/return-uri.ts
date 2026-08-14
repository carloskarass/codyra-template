// Builds the absolute URL to send Keycloak as a redirect target (`redirect_uri`
// on a fresh login, `post_logout_redirect_uri` when an expired session forces a
// re-login) so the user comes back to the route they were actually on instead of
// the bare origin.
//
// The stripping is the whole point, not a tidy-up. Two independent reasons:
//
//   1. The authorization `code` is SINGLE USE. Replaying a URL that still
//      carries one makes the app try to complete an already-consumed callback on
//      arrival, which fails `state` validation and starts yet another login.
//   2. Keycloak APPENDS its callback params to whatever query the redirect_uri
//      already had, it does not replace them. So a replayed `?code=OLD` comes
//      back as `?code=OLD&...&code=NEW`, and `URLSearchParams.get('code')`
//      returns OLD — the stale one — which can never be exchanged.
//
// This matters because the app's own URL keeps those params after a deep-link
// login: `completeCallback()` strips them with `history.replaceState`, but the
// router then re-writes the URL from its own UrlTree (Angular's default
// `urlUpdateStrategy: 'deferred'` sets the browser URL after the guards run),
// which puts the consumed `?code=`/`?state=` straight back into the address bar.
// So any code path that replays `window.location` MUST filter them.
const OIDC_CALLBACK_PARAMS = ['code', 'state', 'session_state', 'iss'] as const;

/**
 * The current location as an absolute URL safe to hand Keycloak as a redirect
 * target: same origin, same path, same query MINUS the OIDC callback params.
 *
 * Takes the location as a parameter rather than reading `window.location` so it
 * stays a pure function and specs can exercise it without navigating the Karma
 * page (the same reason `KEYCLOAK_LOCATION` exists as an injectable seam).
 */
export function returnUriFor(
  location: Pick<Location, 'origin' | 'pathname' | 'search'>,
): string {
  const params = new URLSearchParams(location.search);
  for (const param of OIDC_CALLBACK_PARAMS) {
    params.delete(param);
  }
  const query = params.toString();
  return location.origin + location.pathname + (query ? `?${query}` : '');
}
