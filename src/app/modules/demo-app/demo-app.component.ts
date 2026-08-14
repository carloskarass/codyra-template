import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KBackTitle, KCellDef, KDataGrid, KTitle } from '@carloskarass/kairos-ui';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { ListEmptyComponent } from '../../shared/list/list-empty.component';
import { ListErrorComponent } from '../../shared/list/list-error.component';
import { ListHeaderComponent } from '../../shared/list/list-header.component';
import { ListLoadingComponent } from '../../shared/list/list-loading.component';

interface DemoRow {
  id: string;
  name: string;
  status: 'Active' | 'Inactive' | 'Pending';
  owner: string;
}

@Component({
  selector: 'app-demo-app',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    KTitle,
    KBackTitle,
    KDataGrid,
    KCellDef,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatTabsModule,
    MatTooltipModule,
    ListEmptyComponent,
    ListErrorComponent,
    ListHeaderComponent,
    ListLoadingComponent,
  ],
  template: `
    <div class="demo">
      <k-title text="Demo-App"></k-title>
      <p class="lede">
        Catálogo vivo del sistema Kairos. Lo marcado como disponible ya está en el template;
        lo marcado como próximo es el backlog de UI para productos Codyra.
      </p>

      <mat-tab-group animationDuration="0" class="demo-tabs">
        <mat-tab label="Fundamentos">
          <section class="section">
            <h2>Color</h2>
            <div class="swatches">
              @for (token of colors; track token.name) {
                <div class="swatch">
                  <span class="chip" [style.background]="token.value"></span>
                  <code>{{ token.name }}</code>
                </div>
              }
            </div>
          </section>

          <section class="section">
            <h2>Espaciado (escala 4 px)</h2>
            <div class="space-row">
              @for (step of spaces; track step) {
                <div class="space-bar" [style.width.px]="step * 4" [title]="'--space-' + step"></div>
              }
            </div>
          </section>

          <section class="section">
            <h2>Tipografía</h2>
            <p class="type type-3xl">League Spartan 2.5rem</p>
            <p class="type type-xl">Título de sección 1.5rem</p>
            <p class="type type-base">Cuerpo 1rem — el texto de producto va en español.</p>
            <p class="type type-sm muted">Secundario 0.875rem</p>
          </section>

          <section class="section">
            <h2>Radio y elevación</h2>
            <div class="elevations">
              <div class="elev" style="border-radius: var(--radius-sm); box-shadow: var(--shadow-sm)">sm</div>
              <div class="elev" style="border-radius: var(--radius-md); box-shadow: var(--shadow-md)">md</div>
              <div class="elev" style="border-radius: var(--radius-lg); box-shadow: var(--shadow-lg)">lg</div>
              <div class="elev" style="border-radius: var(--radius-xl); box-shadow: var(--shadow-xl)">xl</div>
            </div>
          </section>
        </mat-tab>

        <mat-tab label="Disponibles">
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

          <section class="section">
            <h2>Estados de lista</h2>
            <div class="states">
              <app-list-loading resource="registros" />
              <app-list-error message="Error al cargar el recurso. Verifica que el servidor esté activo." />
              <app-list-empty
                icon="inbox"
                title="No hay registros"
                description="Estado vacío compartido. El call-to-action lo proyecta cada pantalla."
              >
                <button mat-stroked-button color="primary">Crear primero</button>
              </app-list-empty>
            </div>
          </section>

          <section class="section">
            <h2>Botones</h2>
            <div class="row">
              <button mat-raised-button color="primary">Primary</button>
              <button mat-stroked-button color="primary">Secondary</button>
              <button mat-button>Tertiary</button>
              <button mat-raised-button color="warn">Danger</button>
              <button mat-icon-button aria-label="Más" matTooltip="Icon button">
                <mat-icon>more_vert</mat-icon>
              </button>
              <button matMiniFab color="primary" aria-label="Agregar">
                <mat-icon>add</mat-icon>
              </button>
            </div>
          </section>

          <section class="section">
            <h2>Formulario</h2>
            <form class="form-grid">
              <mat-form-field>
                <mat-label>Nombre</mat-label>
                <input matInput [(ngModel)]="formName" name="name" />
              </mat-form-field>
              <mat-form-field>
                <mat-label>Estado</mat-label>
                <mat-select [(ngModel)]="formStatus" name="status">
                  <mat-option value="Active">Activo</mat-option>
                  <mat-option value="Inactive">Inactivo</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-checkbox [(ngModel)]="formCheck" name="check">Notificar al guardar</mat-checkbox>
              <mat-slide-toggle [(ngModel)]="formToggle" name="toggle">Activo</mat-slide-toggle>
            </form>
          </section>

          <section class="section">
            <h2>Feedback</h2>
            <div class="row">
              <button mat-raised-button color="primary" (click)="openConfirm()">Confirm dialog</button>
              <button mat-stroked-button (click)="openToast()">Snackbar</button>
            </div>
          </section>
        </mat-tab>

        <mat-tab label="Próximamente">
          <section class="section">
            <p class="lede">
              Piezas que el sistema de diseño todavía no tiene como componente compartido.
              En KairAccess hoy se reimplementan pantalla a pantalla.
            </p>
            <div class="roadmap">
              @for (item of upcoming; track item.title) {
                <article class="soon">
                  <div class="soon-icon" aria-hidden="true">
                    <mat-icon>{{ item.icon }}</mat-icon>
                  </div>
                  <div>
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.blurb }}</p>
                  </div>
                  <span class="badge">Próximamente</span>
                </article>
              }
            </div>
          </section>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [
    `
      .demo { max-width: 1100px; }
      .lede {
        color: var(--color-text-secondary);
        margin: 0 0 var(--space-6);
        max-width: 62ch;
        line-height: var(--leading-normal);
      }
      .demo-tabs { margin-top: var(--space-4); }
      .section { padding: var(--space-6) 0; }
      .section h2 {
        margin: 0 0 var(--space-4);
        font-size: var(--text-lg);
        color: var(--color-primary-text);
      }
      .swatches, .roadmap {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: var(--space-3);
      }
      .swatch, .elev, .soon, .card {
        background: var(--color-surface);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-sm);
      }
      .swatch { padding: var(--space-3); display: grid; gap: var(--space-2); }
      .chip { display: block; height: 40px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); }
      .swatch code { font-size: var(--text-xs); color: var(--color-text-secondary); }
      .space-row { display: flex; align-items: flex-end; gap: var(--space-2); flex-wrap: wrap; }
      .space-bar { height: 24px; background: var(--color-primary); border-radius: var(--radius-sm); }
      .type { margin: 0 0 var(--space-2); font-family: var(--font-family); }
      .type-3xl { font-size: var(--text-3xl); font-weight: var(--weight-bold); }
      .type-xl { font-size: var(--text-xl); font-weight: var(--weight-semibold); }
      .type-base { font-size: var(--text-base); }
      .type-sm { font-size: var(--text-sm); }
      .muted { color: var(--color-text-secondary); }
      .elevations { display: flex; gap: var(--space-4); flex-wrap: wrap; }
      .elev {
        width: 96px; height: 72px;
        display: grid; place-items: center;
        background: var(--color-surface);
      }
      .card { padding: var(--space-4); }
      .row, .states { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
      .states { flex-direction: column; align-items: stretch; }
      .form-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-3) var(--space-6);
        max-width: 640px;
      }
      .status {
        display: inline-flex;
        padding: 2px 8px;
        border-radius: var(--radius-full);
        font-size: var(--text-xs);
        font-weight: var(--weight-semibold);
      }
      .status-Active { background: var(--color-success-subtle); color: var(--color-success); }
      .status-Inactive { background: var(--color-danger-subtle); color: var(--color-danger); }
      .status-Pending { background: var(--color-warning-subtle); color: var(--color-warning-text); }
      .roadmap { grid-template-columns: 1fr; }
      .soon {
        display: grid;
        grid-template-columns: auto 1fr auto;
        gap: var(--space-4);
        align-items: center;
        padding: var(--space-4);
      }
      .soon h3 { margin: 0 0 var(--space-1); font-size: var(--text-base); }
      .soon p { margin: 0; color: var(--color-text-secondary); }
      .soon-icon {
        width: 40px; height: 40px; border-radius: var(--radius-md);
        display: grid; place-items: center;
        background: var(--color-primary-subtle, var(--kairos-primary-lighter));
        color: var(--color-primary-text);
      }
      .badge {
        font-size: var(--text-xs);
        font-weight: var(--weight-semibold);
        letter-spacing: var(--tracking-wide);
        text-transform: uppercase;
        color: var(--color-text-tertiary);
        border: 1px dashed var(--color-border);
        border-radius: var(--radius-full);
        padding: 4px 10px;
        white-space: nowrap;
      }
      @media (max-width: 768px) {
        .form-grid, .soon { grid-template-columns: 1fr; }
        .badge { justify-self: start; }
      }
    `,
  ],
})
export class DemoAppComponent {
  formName = 'Pórtico norte';
  formStatus = 'Active';
  formCheck = true;
  formToggle = true;

  readonly colors = [
    { name: '--color-primary', value: 'var(--color-primary)' },
    { name: '--color-accent', value: 'var(--color-accent)' },
    { name: '--color-success', value: 'var(--color-success)' },
    { name: '--color-warning', value: 'var(--color-warning)' },
    { name: '--color-danger', value: 'var(--color-danger)' },
    { name: '--color-info', value: 'var(--color-info)' },
    { name: '--color-surface', value: 'var(--color-surface)' },
    { name: '--color-bg', value: 'var(--color-bg)' },
  ];
  readonly spaces = [1, 2, 3, 4, 5, 6, 8, 10, 12];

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

  readonly upcoming = [
    {
      icon: 'filter_list',
      title: 'Filter bar compartido',
      blurb: 'Hoy cada listado arma su propia barra y k-data-grid ya trae otra de búsqueda.',
    },
    {
      icon: 'label',
      title: 'Status chips unificados',
      blurb: 'Cinco paletas distintas en el producto. Un solo componente con tokens success/warning/danger.',
    },
    {
      icon: 'title',
      title: 'Variantes de k-title',
      blurb: 'size / level / density. Hoy el título de página no tiene variantes.',
    },
    {
      icon: 'tune',
      title: 'Densidad Material',
      blurb: 'Sin density config; los overrides de .mat-mdc-* compensan a mano.',
    },
    {
      icon: 'upload_file',
      title: 'Upload y adjuntos',
      blurb: 'Preview de archivos como pieza de librería, no copiada por pantalla.',
    },
    {
      icon: 'search',
      title: 'Búsqueda global',
      blurb: 'No existe en el producto. Command palette o search del header.',
    },
    {
      icon: 'library_add_check',
      title: 'Acciones masivas',
      blurb: 'Seleccionar filas y aplicar un verbo (exportar, archivar, asignar).',
    },
    {
      icon: 'insert_chart',
      title: 'KPI / charts',
      blurb: 'Tarjetas de métrica y gráficos para dashboards de staff.',
    },
    {
      icon: 'linear_scale',
      title: 'Stepper / wizard',
      blurb: 'Flujos de alta en más de un paso (reservas, tickets, onboarding).',
    },
    {
      icon: 'color_lens',
      title: 'Theming por tenant',
      blurb: 'Los tokens ya existen; falta aplicarlos por privada en runtime.',
    },
  ];

  constructor(
    private confirm: ConfirmService,
    private snack: MatSnackBar,
  ) {}

  async openConfirm(): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Confirmar acción',
      message: 'Este es el diálogo compartido. Las acciones destructivas usan danger: true.',
      confirmText: 'Continuar',
      cancelText: 'Cancelar',
    });
    this.snack.open(ok ? 'Confirmado' : 'Cancelado', 'Cerrar', { duration: 2500 });
  }

  openToast(): void {
    this.snack.open('Snackbar de Demo-App', 'Cerrar', { duration: 2500 });
  }

  onGridAction(event: { action: string; row: DemoRow }): void {
    this.snack.open(`${event.action}: ${event.row.name}`, 'Cerrar', { duration: 2000 });
  }
}
