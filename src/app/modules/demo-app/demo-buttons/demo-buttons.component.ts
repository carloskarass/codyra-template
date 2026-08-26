import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-demo-buttons',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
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
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .row { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
    `,
  ],
})
export class DemoButtonsComponent {}
