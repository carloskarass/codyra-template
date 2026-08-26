import { Component } from '@angular/core';
import { KTitle } from '@carloskarass/kairos-ui';

@Component({
  selector: 'app-demo-title-variants',
  standalone: true,
  imports: [KTitle],
  template: `
    <section class="section">
      <h2>k-title — variantes</h2>
      <p class="lede">
        <code>level</code> controla la etiqueta semántica (h1/h2/h3), <code>size</code> el
        tamaño visual y <code>density</code> el interlineado/tracking — los tres son
        independientes entre sí. Sin inputs adicionales, k-title sigue emitiendo
        exactamente el mismo &lt;h1&gt; de siempre.
      </p>
      <div class="title-variants">
        <k-title text="Nivel 1 · lg · default"></k-title>
        <k-title text="Nivel 2 · md · default" [level]="2" size="md"></k-title>
        <k-title text="Nivel 3 · sm · compact" [level]="3" size="sm" density="compact"></k-title>
        <k-title text="Nivel 1 · sm · compact (h1 chico dentro de una card)" size="sm" density="compact"></k-title>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .lede { color: var(--color-text-secondary); margin: 0 0 var(--space-6); max-width: 62ch; line-height: var(--leading-normal); }
      .title-variants { display: grid; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); }
    `,
  ],
})
export class DemoTitleVariantsComponent {}
