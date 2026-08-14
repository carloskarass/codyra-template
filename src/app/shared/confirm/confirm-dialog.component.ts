import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmData {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  /**
   * Id stamped on the message paragraph so the dialog config can point
   * `aria-describedby` at it. Set by ConfirmService — callers do not pass it.
   */
  messageId?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title class="cd-title">{{ data.title || 'Confirmar' }}</h2>
    <mat-dialog-content class="cd-content">
      <p class="cd-message" [attr.id]="data.messageId ?? null">{{ data.message || '¿Estás seguro?' }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="cd-actions">
      <button mat-stroked-button type="button" (click)="close(false)">{{ data.cancelText || 'No' }}</button>
      <button mat-raised-button [color]="data.danger ? 'warn' : 'primary'" type="button" (click)="close(true)">
        {{ data.confirmText || 'Sí' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      /* Token, no el literal: este dialogo se renderiza en el overlay del CDK,
         fuera del arbol de la app, y con "Roboto" quemado era el unico lugar
         que no seguia la tipografia del sistema. Se notaba justo cuando mas
         importa — un dialogo de confirmacion, encima del contenido. */
      :host { display:block; font-family: var(--font-family); }
      .cd-title { font-weight:600; margin:0; }
      /* No min-width here. It used to demand 320px plus 48px of horizontal
         padding from a surface that Material caps at 80vw, so at a 320px
         viewport the content asked for more room than the widest possible pane
         (288px) could ever give, and the panel's overflow:hidden cut the
         message off with no way to reach it. Measured: 72px of the sentence
         painted outside the surface at 320, 40px at 360, 16px at 390. The
         dialog is sized by its configured width now, which the viewport clamp
         in ConfirmService keeps inside the screen. */
      .cd-content { padding-top: 0.5rem; }
      /* Token, not a literal: the dialog renders in the CDK overlay under
         <body>, which carries .dark-theme — a hardcoded #424242 stayed dark
         grey on the dark surface and failed contrast. */
      .cd-message { margin: 0; color: var(--color-text-secondary); white-space: pre-line; }
      .cd-actions { padding-top: 0.75rem; gap:0.75rem; }
      /* 44px visible height, the platform touch-target recommendation. Material
         renders these 36px tall.
         min-height, NOT height: the label has to be able to grow. A fixed
         height would clip the longest confirm labels, and this dialog carries
         the longest copy in the product.
         Note what this does and does not change: Material already ships an
         invisible .mat-mdc-button-touch-target of 48px, so the POINTER target
         was already 48px and met the recommendation. What was 36px was the
         visible affordance, 12px shorter than the region that actually
         responds to a tap. This closes that gap; it does not create a hit area
         that did not exist. Scoped to .cd-actions on purpose — every other
         button in the app is a separate decision. */
      .cd-actions button { min-height: 44px; }
      /* On a narrow screen the two buttons no longer fit on one row, and the
         default wrap produced two right-aligned rows of DIFFERENT widths (102px
         over 138px) — which reads as a rendering fault, not as a choice. Stack
         them full-width instead, confirming action on top, the usual mobile
         order. column-reverse keeps the DOM order (cancel, then confirm), so
         tab order still reaches Cancel first: on a destructive gate, landing on
         the safe option first is the behaviour we want anyway. */
      @media (max-width: 400px) {
        .cd-actions { flex-direction: column-reverse; align-items: stretch; }
        /* Material ships
             .mat-mdc-dialog-actions .mat-mdc-button-base + .mat-mdc-button-base
               { margin-left: 8px }
           which is right for a horizontal row of actions and wrong the moment
           the row becomes a column: the margin stays HORIZONTAL, so the second
           button sat 8px to the right of the first. Two buttons of identical
           width with left edges at 36px and 44px — measured on iPhone SE, and
           exactly the "one sits further out than the other" the user reported.
           It also overflowed the actions' right padding by 8px, which no
           clipping check caught because nothing was clipped, only misplaced.
           Zero it (both sides, so RTL behaves too) and let the gap property own
           the spacing. align-items: stretch already gives the full width, so
           there is no width: 100% left for a stray margin to push out of the
           box again.

           The selector deliberately mirrors Material's. Angular's emulated
           encapsulation appends the scoping attribute to the LAST compound
           selector only, so ".cd-actions button" weighs (0,2,1) and
           ".cd-actions .mat-mdc-button-base" weighs (0,3,0) — a TIE with
           Material's (0,3,0), which Material then wins on emission order.
           Repeating the adjacent-sibling step takes it to (0,4,0), which wins
           outright and needs no !important. */
        .cd-actions .mat-mdc-button-base + .mat-mdc-button-base {
          margin-left: 0;
          margin-right: 0;
        }
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
  data = inject(MAT_DIALOG_DATA) as ConfirmData;

  close(result: boolean) { this.dialogRef.close(result); }
}
