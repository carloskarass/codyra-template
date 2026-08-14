import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

export interface Item {
  id: string;
  name: string;
  description?: string;
  status?: string;
}

const SEED: Item[] = [
  { id: '1', name: 'Pórtico norte', description: 'Acceso principal', status: 'Active' },
  { id: '2', name: 'Sala de juntas', description: 'Reserva por slot', status: 'Active' },
  { id: '3', name: 'Bodega B', description: 'Inventario cerrado', status: 'Inactive' },
];

@Injectable({ providedIn: 'root' })
export class ItemsService {
  private local = SEED.map((item) => ({ ...item }));

  getAll(): Observable<Item[]> {
    return of(this.local.map((item) => ({ ...item })));
  }

  getOne(id: string): Observable<Item> {
    const found = this.local.find((item) => item.id === id);
    return found ? of({ ...found }) : throwError(() => new Error('Not found'));
  }

  create(payload: Partial<Item>): Observable<Item> {
    const created: Item = {
      id: crypto.randomUUID(),
      name: payload.name ?? 'Sin nombre',
      description: payload.description,
      status: payload.status ?? 'Active',
    };
    this.local = [created, ...this.local];
    return of(created);
  }

  update(id: string, payload: Partial<Item>): Observable<Item> {
    this.local = this.local.map((item) =>
      item.id === id ? { ...item, ...payload, id } : item,
    );
    const updated = this.local.find((item) => item.id === id);
    return updated ? of({ ...updated }) : throwError(() => new Error('Not found'));
  }

  delete(id: string): Observable<void> {
    this.local = this.local.filter((item) => item.id !== id);
    return of(void 0);
  }
}
