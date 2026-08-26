import { Component } from '@angular/core';
import { KBackTitle, KCellDef, KDataGrid } from '@carloskarass/kairos-ui';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ListHeaderComponent } from '../../../shared/list/list-header.component';

interface DemoRow {
  id: string;
  name: string;
  status: 'Active' | 'Inactive' | 'Pending';
  owner: string;
}

@Component({
  selector: 'app-demo-data-grid',
  standalone: true,
  imports: [KBackTitle, KCellDef, KDataGrid, MatButtonModule, MatIconModule, ListHeaderComponent],
  template: `
    <section class="section">
      <h2>kairos-ui</h2>
      <k-back-title text="k-back-title" backPath="/demo"></k-back-title>
      <app-list-header title="Listado de ejemplo">
        <button matMiniFab color="primary" aria-label="Agregar ejemplo">
          <mat-icon>add</mat-icon>
        </button>
      </app-list-header>
      <div class="card">
        <k-data-grid
          [data]="rows"
          [columns]="columns"
          [pageSize]="5"
          [actions]="actions"
          [rowClickable]="true"
          (action)="onGridAction($event)"
        >
          <ng-template kCellDef="status" let-value>
            <span class="status" [class]="'status-' + value">{{ value }}</span>
          </ng-template>
        </k-data-grid>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .card { background: var(--color-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); padding: var(--space-4); }
      .status { display: inline-flex; padding: 2px 8px; border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--weight-semibold); }
      .status-Active { background: var(--color-success-subtle); color: var(--color-success); }
      .status-Inactive { background: var(--color-danger-subtle); color: var(--color-danger); }
      .status-Pending { background: var(--color-warning-subtle); color: var(--color-warning-text); }
    `,
  ],
})
export class DemoDataGridComponent {
  readonly rows: DemoRow[] = [
    { id: '1', name: 'Acceso principal', status: 'Active', owner: 'Admin' },
    { id: '2', name: 'QR visitante', status: 'Pending', owner: 'Vigilante' },
    { id: '3', name: 'Multa impaga', status: 'Inactive', owner: 'Comité' },
  ];
  readonly columns = [
    { field: 'actions', label: 'Acciones' },
    { field: 'name', label: 'Nombre' },
    { field: 'status', label: 'Estado' },
    { field: 'owner', label: 'Responsable' },
  ];
  readonly actions = [
    { name: 'view', icon: 'visibility', label: 'Ver' },
    { name: 'edit', icon: 'edit', label: 'Editar' },
    { name: 'delete', icon: 'delete', label: 'Eliminar', color: 'warn' },
  ];

  constructor(private snack: MatSnackBar) {}

  onGridAction(event: { action: string; row: DemoRow }): void {
    this.snack.open(`${event.action}: ${event.row.name}`, 'Cerrar', { duration: 2000 });
  }
}
