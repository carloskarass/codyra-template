import { Role } from './role.enum';

const ALL_ROLES: Role[] = [
  Role.SuperAdmin,
  Role.Administrator,
  Role.Committee,
  Role.Accountant,
  Role.Watchman,
  Role.Resident,
  Role.User,
];

export const READ_ACCESS = {
  '/demo': ALL_ROLES,
  '/dashboard': ALL_ROLES,
  '/items': ALL_ROLES,
} satisfies Record<string, Role[]>;

export function canReadRoute(
  route: string | undefined,
  role: string | null,
): boolean {
  if (route === undefined) return true;
  const allowed = (READ_ACCESS as Record<string, readonly Role[] | undefined>)[route];
  if (!allowed) return true;
  return role != null && (allowed as readonly string[]).includes(role);
}
