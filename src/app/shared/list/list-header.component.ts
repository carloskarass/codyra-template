import { Component, Input } from '@angular/core';
import { KTitle } from '@carloskarass/kairos-ui';

/**
 * The title-plus-action row above a list.
 *
 * The same flex rule was hand-written under 15 different class names
 * (.providers-header, .usuarios-header, .cards-header, .list-header, ...), and
 * fee-concepts-list.component.ts:21 even styles itself with .providers-header --
 * a copy-paste leftover. Project the action so each screen keeps its own button
 * and its own role gating:
 *
 *   <app-list-header title="Proveedores">
 *     <button matMiniFab color="primary" (click)="add()" aria-label="Agregar proveedor">
 *       <mat-icon>add</mat-icon>
 *     </button>
 *   </app-list-header>
 *
 * El aria-label del ejemplo no es adorno: un boton de solo icono no tiene
 * nombre accesible, y matTooltip no sirve para eso (Material lo mapea a
 * aria-describedby, que es la descripcion, no el nombre). Medido con axe: 99
 * nodos violando `button-name` en seis pantallas.
 *
 * k-title must keep emitting <h1>: 17+ smoke assertions locate these screens
 * with getByRole('heading', { name }), and two spec files say so in comments
 * (accesos.smoke.spec.ts:14, residentes-usuarios.smoke.spec.ts:15).
 */
@Component({
  selector: 'app-list-header',
  standalone: true,
  imports: [KTitle],
  template: `
    <div class="list-header">
      <k-title [text]="title"></k-title>
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      /* contents, not block. This host is a purely structural wrapper: the flex
         row below is what should participate in the page layout. With
         display:block the host generates a second box around the same content,
         which changes nothing visually but duplicates every geometric
         measurement of the row -- the overflow gate immediately reported the
         header's pre-existing (and previously accepted) clipping twice, once on
         app-list-header and once on div.list-header. display:contents removes
         the box so the row lays out exactly as the hand-written div it
         replaced. */
      :host { display: contents; }

      .list-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-3);
        margin-bottom: var(--space-6);
        width: 100%;
      }

      /* Styling the k-title HOST element works -- it lives in this template, so
         the emulated-encapsulation shim tags it with our content attribute.
         min-width:0 is the part that matters: without it the flex item refuses
         to shrink below its content and pushes the action button off a narrow
         viewport (responsive audit, Fix 1).

         The consumers this component replaces also carried a rule of the shape
         .X-header k-title h1 { line-height: 1.2; overflow-wrap: break-word; }
         That rule is DEAD and is deliberately not carried over. Verified in the
         emitted bundle: it ships as

           .X-header[_ngcontent-%COMP%] k-title[_ngcontent-%COMP%] h1[_ngcontent-%COMP%]

         but the h1 is rendered by k-title's own template and carries k-title's
         content attribute, so it can never match. Reviving it through ::ng-deep
         would change the rendered line-height from k-title.css's 1.1 to 1.2 on
         every list screen at once -- a real visual change that needs the
         visual-regression gate first. */
      .list-header k-title {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: center;
        margin: 0;
      }

      /* The action button arrives through ng-content, and projected content
         keeps the encapsulation attribute of the component that DECLARED it --
         the caller -- not ours. A plain descendant selector here would be
         shimmed with our attribute and never match: the same dead-CSS trap as
         the k-title h1 rule above. ::ng-deep is the mechanism that works, and it
         stays contained because the .list-header part still carries our
         attribute, so it cannot escape this component's subtree. */
      .list-header ::ng-deep button {
        flex-shrink: 0;
      }

      /* Sizing is scoped to the mini-fab specifically. A blanket button rule
         would squash a projected text button to 40x40 -- the header has to stay
         usable for screens whose action is a labelled button, not a FAB.
         40px is the touch target the responsive audit settled on. */
      .list-header ::ng-deep .mat-mdc-mini-fab {
        box-shadow: var(--shadow-sm);
        height: 40px;
        width: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    `,
  ],
})
export class ListHeaderComponent {
  @Input() title = '';
}
