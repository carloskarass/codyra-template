import { Component } from '@angular/core';

@Component({
  selector: 'app-demo-spacing-scale',
  standalone: true,
  template: `
    <section class="section">
      <h2>Espaciado (escala 4 px)</h2>
      <div class="space-row">
        @for (step of spaces; track step) {
          <div class="space-bar" [style.width.px]="step * 4" [title]="'--space-' + step"></div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .space-row { display: flex; align-items: flex-end; gap: var(--space-2); flex-wrap: wrap; }
      .space-bar { height: 24px; background: var(--color-primary); border-radius: var(--radius-sm); }
    `,
  ],
})
export class DemoSpacingScaleComponent {
  readonly spaces = [1, 2, 3, 4, 5, 6, 8, 10, 12];
}
