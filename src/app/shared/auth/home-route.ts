import { Role } from './role.enum';

export function resolveHomeRoute(role: Role | null): string {
  if (role) return '/dashboard';
  return '/access-denied';
}
