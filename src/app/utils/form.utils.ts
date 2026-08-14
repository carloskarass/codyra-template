import { FormGroup } from '@angular/forms';

export function sanitizeForm<T>(form: FormGroup): Partial<T> {
  const raw = form.value as Record<string, unknown>;
  const entries = Object.entries(raw).filter(([, v]) => v !== null && v !== undefined);
  const out = entries.reduce((acc, [k, v]) => {
    // convert empty strings to undefined to avoid nullability issues on backend
    acc[k as keyof T] = v === '' ? undefined : (v as unknown as T[keyof T]);
    return acc;
  }, {} as Partial<T>);
  return out;
}
