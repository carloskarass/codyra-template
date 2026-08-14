import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * The "there is nothing here yet" state for a list screen.
 *
 * 18 of the app's 30 grids have no empty state at all: with zero rows they
 * render an empty table complete with a live search box, a "0 - 0 de 0"
 * paginator and two export buttons. The 8 that do have one implement it 7
 * different ways.
 *
 * Project the call-to-action as content so each screen keeps its own verb:
 *
 *   <app-list-empty icon="local_shipping" title="No hay proveedores registrados">
 *     <button mat-stroked-button color="primary" (click)="add()">Registrar proveedor</button>
 *   </app-list-empty>
 *
 * Copy stays with the caller on purpose -- two empty-state strings are asserted
 * verbatim by the smoke suite ('No hay reservas registradas.' in
 * reservas.smoke.spec.ts:55 and 'No tienes notificaciones' in
 * notifications.smoke.spec.ts), so those screens must keep their exact wording.
 */
@Component({
  selector: 'app-list-empty',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="list-empty">
      @if (icon) {
        <mat-icon class="list-empty-icon">{{ icon }}</mat-icon>
      }
      <p class="list-empty-title">{{ title }}</p>
      @if (description) {
        <p class="list-empty-desc">{{ description }}</p>
      }
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      /* See list-header.component.ts: structural wrapper, no box of its own. */
      :host { display: contents; }

      .list-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: var(--space-3);
        padding: var(--space-12) var(--space-4);
        background: var(--color-surface);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-md);
      }

      .list-empty-icon {
        width: 48px;
        height: 48px;
        font-size: 48px;
        color: var(--color-text-tertiary);
      }

      .list-empty-title {
        margin: 0;
        font-size: var(--text-lg);
        font-weight: var(--weight-semibold);
        color: var(--color-text);
      }

      /* 42ch keeps the sentence inside the comfortable measure for reading at
         any viewport, instead of stretching to the full width of a 1920px card. */
      .list-empty-desc {
        margin: 0;
        max-width: 42ch;
        color: var(--color-text-secondary);
        line-height: var(--leading-normal);
      }

      @media (max-width: 768px) {
        .list-empty { padding: var(--space-8) var(--space-4); }
      }
    `,
  ],
})
export class ListEmptyComponent {
  /** Material icon ligature. Optional. */
  @Input() icon = '';
  @Input() title = '';
  @Input() description = '';
}
