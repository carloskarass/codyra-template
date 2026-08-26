import { Component } from '@angular/core';

@Component({
  selector: 'app-demo-color-tokens',
  standalone: true,
  template: `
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
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: var(--space-3); }
      .swatch { background: var(--color-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); padding: var(--space-3); display: grid; gap: var(--space-2); }
      .chip { display: block; height: 40px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); }
      .swatch code { font-size: var(--text-xs); color: var(--color-text-secondary); }
    `,
  ],
})
export class DemoColorTokensComponent {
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
}
