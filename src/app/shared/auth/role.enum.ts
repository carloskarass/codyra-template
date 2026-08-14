export const Role = {
  Administrator: 'Administrator',
  Watchman: 'Watchman',
  Accountant: 'Accountant',
  Committee: 'Committee',
  Resident: 'Resident',
  User: 'User',
  SuperAdmin: 'SuperAdmin',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const ROLE_LABELS: Record<Role, string> = {
  [Role.Administrator]: 'Administrador',
  [Role.Watchman]: 'Vigilante',
  [Role.Accountant]: 'Contador',
  [Role.Committee]: 'Comité',
  [Role.Resident]: 'Residente',
  [Role.User]: 'Usuario',
  [Role.SuperAdmin]: 'Super Administrador',
};

export function roleLabel(value: string): string {
  return (ROLE_LABELS as Record<string, string>)[value] ?? value;
}
