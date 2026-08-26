import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ListEmptyComponent } from '../../../shared/list/list-empty.component';
import { ListErrorComponent } from '../../../shared/list/list-error.component';
import { ListLoadingComponent } from '../../../shared/list/list-loading.component';

@Component({
  selector: 'app-demo-list-states',
  standalone: true,
  imports: [MatButtonModule, ListEmptyComponent, ListErrorComponent, ListLoadingComponent],
  template: `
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
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .states { display: flex; flex-direction: column; align-items: stretch; gap: var(--space-3); }
    `,
  ],
})
export class DemoListStatesComponent {}
