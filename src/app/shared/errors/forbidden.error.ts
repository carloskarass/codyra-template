import { HttpErrorResponse } from '@angular/common/http';

// Typed marker for a GET request that the current role is not permitted to
// read (backend 403). The interceptor rethrows this instead of the raw
// HttpErrorResponse so list load handlers can render an honest "no
// permission" message instead of the generic outage copy. See
// src/app/services/auth.interceptor.ts and
// src/app/shared/errors/list-load-error.ts.
export class ForbiddenError extends Error {
  // Mirrors HttpErrorResponse.status/.url at the top level (FIX 3,
  // sdd/misrouted-403-fix) so existing/future `err.status === 403`-style
  // handlers work on a caught ForbiddenError without needing to know about
  // `.original` first. `.original` is kept for full HttpErrorResponse access.
  readonly status: number;
  readonly url: string | null;

  constructor(readonly original: HttpErrorResponse) {
    super('Forbidden: the current role may not read this resource.');
    this.name = 'ForbiddenError';
    this.status = original.status;
    this.url = original.url;
    // Restore the prototype chain broken by transpiling Error subclasses.
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}
