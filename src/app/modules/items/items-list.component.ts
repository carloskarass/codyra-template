import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { KDataGrid } from '@carloskarass/kairos-ui';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { ListEmptyComponent } from '../../shared/list/list-empty.component';
import { ListErrorComponent } from '../../shared/list/list-error.component';
import { ListHeaderComponent } from '../../shared/list/list-header.component';
import { ListLoadingComponent } from '../../shared/list/list-loading.component';
import { resolveListLoadError } from '../../shared/errors/list-load-error';
import { canCreate } from '../../shared/auth/create-access';
import { AuthService } from '../../services/auth.service';
import { Item, ItemsService } from '../../services/items.service';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [
    KDataGrid,
    MatButtonModule,
    MatIconModule,
    ListEmptyComponent,
    ListErrorComponent,
    ListHeaderComponent,
    ListLoadingComponent,
  ],
  template: `
    <div class="page-container">
      <app-list-header title="Ítems">
        @if (canAdd) {
          <button matMiniFab color="primary" (click)="add()" aria-label="Agregar ítem">
            <mat-icon>add</mat-icon>
          </button>
        }
      </app-list-header>

      @if (loading()) {
        <app-list-loading resource="ítems" />
      }

      @if (errorMessage()) {
        <app-list-error [message]="errorMessage()" />
      }

      @if (!loading() && !errorMessage() && items.length === 0) {
        <app-list-empty
          icon="inventory_2"
          title="No hay ítems registrados"
          description="Crea el primero para ver el patrón de listado + detalle."
        >
          @if (canAdd) {
            <button mat-stroked-button color="primary" (click)="add()">Registrar ítem</button>
          }
        </app-list-empty>
      }

      @if (!loading() && items.length > 0) {
        <div class="card">
          <k-data-grid
            [data]="items"
            [columns]="columns"
            [pageSize]="10"
            [actions]="actions"
            [rowClickable]="true"
            (rowClick)="view($event)"
            (action)="onAction($event)"
          />
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page-container { max-width: 100%; }
      .card {
        background: var(--color-surface);
        padding: var(--space-4);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-md);
      }
    `,
  ],
})
export class ItemsListComponent implements OnInit {
  items: Item[] = [];
  loading = signal(false);
  errorMessage = signal('');

  columns = [
    { field: 'actions', label: 'Acciones' },
    { field: 'name', label: 'Nombre' },
    { field: 'description', label: 'Descripción' },
    { field: 'status', label: 'Estado' },
  ];
  actions = [
    { name: 'view', icon: 'visibility', label: 'Ver' },
    { name: 'edit', icon: 'edit', label: 'Editar' },
    { name: 'delete', icon: 'delete', label: 'Eliminar', color: 'warn' },
  ];

  constructor(
    private router: Router,
    private svc: ItemsService,
    private confirm: ConfirmService,
    private auth: AuthService,
  ) {}

  get canAdd(): boolean {
    return canCreate('/items/new', this.auth.userRole());
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.svc.getAll().subscribe({
      next: (data) => {
        this.items = data;
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.items = [];
        this.errorMessage.set(resolveListLoadError(err, 'ítems'));
      },
    });
  }

  add(): void {
    void this.router.navigate(['/items', 'new']);
  }

  view(row: Item): void {
    void this.router.navigate(['/items', row.id, 'view']);
  }

  async onAction(event: { action: string; row: Item }): Promise<void> {
    if (event.action === 'view') {
      this.view(event.row);
      return;
    }
    if (event.action === 'edit') {
      void this.router.navigate(['/items', event.row.id, 'edit']);
      return;
    }
    if (event.action === 'delete') {
      const ok = await this.confirm.confirm({
        title: 'Eliminar ítem',
        message: `¿Eliminar "${event.row.name}"? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        danger: true,
      });
      if (!ok) return;
      this.svc.delete(event.row.id).subscribe({
        next: () => this.load(),
        error: () => this.errorMessage.set('Error al eliminar. Intenta de nuevo.'),
      });
    }
  }
}
