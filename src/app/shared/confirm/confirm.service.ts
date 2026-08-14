import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ConfirmDialogComponent, ConfirmData } from './confirm-dialog.component';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  // Feeds the per-dialog id below. An instance counter rather than a module
  // constant so a test that recreates the service starts from zero.
  private nextMessageId = 0;

  constructor(private dialog: MatDialog) {}

  async confirm(data: ConfirmData): Promise<boolean> {
    // aria-describedby takes the id of an element, and the element that carries
    // the consequence sentence lives inside the dialog component. So the id is
    // minted here and handed to the template through `data`: the config and the
    // element have to agree on one string, and only this method sees both.
    const messageId = `confirm-dialog-message-${this.nextMessageId++}`;

    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { ...data, messageId },
      width: '460px',
      // Material M2 caps EVERY dialog pane at 80vw
      // (dialog-container-max-width / -small-max-width in
      // @angular/material/dialog/_m2-dialog.scss) and, unlike M3, ships no
      // small-screen adaptation. That cap is why the 460px above never rendered
      // below ~575px, and why widening it alone changed nothing.
      //
      // The clamp belongs HERE and not in CSS: MatDialog forwards width and
      // maxWidth to OverlayRef.updateSize(), which writes them as inline styles
      // on the pane. Inline beats both Material's own rule and the theme token
      // with no specificity contest. The two CSS-shaped alternatives both lose:
      // a `max-width` under `panelClass` merely TIES (0,2,0) with
      // `.cdk-overlay-pane.mat-mdc-dialog-panel` and is decided by emission
      // order, and overriding `--mat-dialog-container-small-max-width` on
      // `:root` fails in dark mode only, because `.dark-theme` re-declares that
      // token on `body` — a nearer ancestor of the CDK overlay container.
      //
      // `calc(100vw - 32px)`, not `90vw`: this keeps a fixed 16px gutter at
      // every width instead of scaling it, and it does not throw away the 460px
      // design width on large screens.
      maxWidth: 'calc(100vw - 32px)',
      panelClass: 'confirm-dialog-panel',
      autoFocus: false,
      ariaDescribedBy: messageId,
      // Material defaults this to false. Without it the dialog announces itself
      // as a plain dialog and assistive tech is not told the rest of the page is
      // inert, even though the CDK does mark it aria-hidden.
      ariaModal: true,
    });
    const result = await firstValueFrom(ref.afterClosed());
    return !!result;
  }
}
