import { ForbiddenError } from './forbidden.error';

// Single source of truth for list-load error copy. `ForbiddenError` (a
// normalized GET 403 from auth.interceptor.ts) maps to the honest
// "no permission" message; any other error keeps the existing generic
// per-label outage message. Called from each list component's load error
// handler instead of duplicating this mapping 13 times.
export function resolveListLoadError(err: unknown, resourceLabel: string): string {
  if (err instanceof ForbiddenError) {
    return 'No tienes permiso para ver esta sección.';
  }
  return `Error al cargar ${resourceLabel}. Verifica que el servidor esté activo.`;
}
