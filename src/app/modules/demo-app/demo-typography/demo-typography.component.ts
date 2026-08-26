import { Component } from '@angular/core';

@Component({
  selector: 'app-demo-typography',
  standalone: true,
  template: `
    <section class="section">
      <h2>Tipografía</h2>
      <p class="type type-3xl">League Spartan 2.5rem</p>
      <p class="type type-xl">Título de sección 1.5rem</p>
      <p class="type type-base">Cuerpo 1rem — el texto de producto va en español.</p>
      <p class="type type-sm muted">Secundario 0.875rem</p>
    </section>
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .type { margin: 0 0 var(--space-2); font-family: var(--font-family); }
      .type-3xl { font-size: var(--text-3xl); font-weight: var(--weight-bold); }
      .type-xl { font-size: var(--text-xl); font-weight: var(--weight-semibold); }
      .type-base { font-size: var(--text-base); }
      .type-sm { font-size: var(--text-sm); }
      .muted { color: var(--color-text-secondary); }
    `,
  ],
})
export class DemoTypographyComponent {}
