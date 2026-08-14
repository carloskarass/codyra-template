import { Role } from './role.enum';

export const CREATE_ACCESS = {
  '/items/new': [Role.SuperAdmin, Role.Administrator],
} satisfies Record<string, Role[]>;

export type CreateRoute = keyof typeof CREATE_ACCESS;

export function createFallbackRoute(route: CreateRoute): string {
  return route.slice(0, -'/new'.length);
}

export function canCreate(route: CreateRoute, role: string | null): boolean {
  const allowed = CREATE_ACCESS[route] as readonly string[];
  return role != null && role !== '' && allowed.includes(role);
}
