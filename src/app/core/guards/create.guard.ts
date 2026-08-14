import { CanActivateFn } from '@angular/router';
import { roleGuard } from './role.guard';
import {
  CREATE_ACCESS,
  CreateRoute,
  createFallbackRoute,
} from '../../shared/auth/create-access';

// Route guard for the create ("Agregar") routes, DERIVED from CREATE_ACCESS —
// the same map the list screens use to decide whether to render the button.
//
// This is the structural half of the 2026-08-09 dead-button fix: previously
// each create route restated its own allow-list inline in app.routes.ts, so the
// button and the guard were two lists kept in sync by discipline alone, and
// they drifted. Passing a route key instead of a role array makes that drift
// unrepresentable — there is no second list to get wrong.
//
// Both the allow-list AND the rejection fallback come from the route key, so
// adding a create route cannot forget either one.
export function createGuard(route: CreateRoute): CanActivateFn {
  return roleGuard({
    allow: CREATE_ACCESS[route],
    redirectTo: createFallbackRoute(route),
  });
}
