import { Component, Input } from '@angular/core';

/**
 * The loading placeholder shown while a list resolves.
 *
 * Replaces 43 hand-written blocks (27 `.list-loading` + 16 `.loading`) whose
 * copy had drifted into 19 distinct strings -- "Cargando accesos...",
 * "Cargando tarjetas...", a bare "Cargando...", and one screen with no `<p>` at
 * all. Pass the resource name and the phrasing stays uniform.
 *
 * Deliberately text, not a spinner: the whole app has exactly one
 * MatProgressSpinner today, and introducing spinners everywhere is a separate
 * decision with its own motion and reduced-motion implications.
 */
@Component({
  selector: 'app-list-loading',
  standalone: true,
  template: `
    <div class="list-loading">
      <p>{{ text }}</p>
    </div>
  `,
  styles: [
    `
      /* See list-header.component.ts: structural wrapper, no box of its own. */
      :host { display: contents; }

      .list-loading {
        display: flex;
        justify-content: center;
        padding: var(--space-8);
        color: var(--color-text-secondary);
      }

      .list-loading p { margin: 0; }
    `,
  ],
})
export class ListLoadingComponent {
  /** Lower-case plural resource name, e.g. "proveedores". Optional. */
  @Input() resource = '';

  get text(): string {
    return this.resource ? `Cargando ${this.resource}...` : 'Cargando...';
  }
}
