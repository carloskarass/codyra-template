import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Role } from '../../shared/auth/role.enum';

export interface RoleGuardOptions {
  readonly allow: readonly Role[];
  readonly redirectTo: string;
}

// Factory generalizing role-gated route access: activates when the current
// user's role is in `allow`, otherwise redirects to `redirectTo`. Used to
// build role-specific guards (e.g. mutateGuard) without duplicating the
// inject/redirect boilerplate per route family.
export function roleGuard(options: RoleGuardOptions): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const role = auth.userRole();
    if (role && options.allow.includes(role as Role)) return true;
    return router.createUrlTree([options.redirectTo]);
  };
}
