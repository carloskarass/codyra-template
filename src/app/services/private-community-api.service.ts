import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PrivateCommunityRef } from '../common/interfaces/auth.interface';

// Raw shape returned by the backend's `PrivateCommunity` Mongoose schema
// (KairAccessBackend/src/private-community/schemas/private-community.schema.ts).
// Trimmed here to the `{id, code, name}` shape actually consumed by
// `ProjectContextService` -- the full CRUD entity (contactEmails, phone,
// address, timezone, isActive, timestamps) belongs to a future dedicated
// privada-administration screen, not the project-context selector.
interface PrivateCommunityApiRaw {
  _id: string;
  code: string;
  name: string;
}

/**
 * Thin `GET /private-community` wrapper (sdd/multi-tenant-privadas Slice 4,
 * WU-F3). The endpoint is SuperAdmin-only server-side
 * (`@Roles(Role.SuperAdmin)` at the controller class level); this service
 * has no client-side role gate of its own -- `ProjectContextService` is the
 * single caller and only invokes it for a SuperAdmin.
 */
@Injectable({ providedIn: 'root' })
export class PrivateCommunityApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/private-community`;

  private map(raw: PrivateCommunityApiRaw): PrivateCommunityRef {
    return { id: String(raw._id), code: raw.code, name: raw.name };
  }

  findAll(): Observable<PrivateCommunityRef[]> {
    return this.http
      .get<PrivateCommunityApiRaw[]>(this.apiUrl)
      .pipe(map((items) => items.map((i) => this.map(i))));
  }
}
