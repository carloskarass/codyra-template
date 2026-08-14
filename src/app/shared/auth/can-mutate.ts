import { Role } from './role.enum';

export const canMutate = (role: string | null): boolean =>
  role === Role.Administrator || role === Role.SuperAdmin;
