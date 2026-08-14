import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Role } from '../../shared/auth/role.enum';
import { resolveHomeRoute } from '../../shared/auth/home-route';

// Role-aware landing (FIX: PKCE login must reach the right screen).
//
// MUST be a `canActivate`, NOT a functional `redirectTo`: Angular resolves
// `redirectTo` values in the `applyRedirects` phase, which runs BEFORE the
// parent layout's `canActivate` executes `AuthService.bootstrap()` (the async
// step that sets `userRole()`). A functional `redirectTo` therefore always
// read `userRole() === null` on the callback landing and sent every role to
// /access-denied. A `canActivate` on this child runs AFTER the parent
// authGuard has bootstrapped, so `userRole()` holds the decoded Keycloak role
// here. Returning a UrlTree redirects without ever activating a component.
export const homeLandingGuard: CanActivateFn = (): ReturnType<CanActivateFn> => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const role = auth.userRole() as Role | null;
  return router.createUrlTree([resolveHomeRoute(role)]);
};
