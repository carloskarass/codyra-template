import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-demo-upcoming',
  standalone: true,
  imports: [MatIconModule],
  template: `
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
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .lede { color: var(--color-text-secondary); margin: 0 0 var(--space-6); max-width: 62ch; line-height: var(--leading-normal); }
      .roadmap { display: grid; grid-template-columns: 1fr; gap: var(--space-3); }
      .soon { background: var(--color-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); display: grid; grid-template-columns: auto 1fr auto; gap: var(--space-4); align-items: center; padding: var(--space-4); }
      .soon h3 { margin: 0 0 var(--space-1); font-size: var(--text-base); }
      .soon p { margin: 0; color: var(--color-text-secondary); }
      .soon-icon { width: 40px; height: 40px; border-radius: var(--radius-md); display: grid; place-items: center; background: var(--color-primary-subtle, var(--kairos-primary-lighter)); color: var(--color-primary-text); }
      .badge { font-size: var(--text-xs); font-weight: var(--weight-semibold); letter-spacing: var(--tracking-wide); text-transform: uppercase; color: var(--color-text-tertiary); border: 1px dashed var(--color-border); border-radius: var(--radius-full); padding: 4px 10px; white-space: nowrap; }
      @media (max-width: 768px) {
        .soon { grid-template-columns: 1fr; }
        .badge { justify-self: start; }
      }
    `,
  ],
})
export class DemoUpcomingComponent {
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
}
