export const STATUS_VALUES = ['Active', 'Inactive'] as const;
export type UserStatus = (typeof STATUS_VALUES)[number];

export const STATUS_LABELS: Record<UserStatus, string> = {
  Active: 'Activo',
  Inactive: 'Inactivo',
};

export function statusLabel(value: string): string {
  return (STATUS_LABELS as Record<string, string>)[value] ?? value;
}
