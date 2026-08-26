import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConfirmService } from '../../../shared/confirm/confirm.service';

@Component({
  selector: 'app-demo-feedback',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <section class="section">
      <h2>Feedback</h2>
      <div class="row">
        <button mat-raised-button color="primary" (click)="openConfirm()">Confirm dialog</button>
        <button mat-stroked-button (click)="openToast()">Snackbar</button>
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
export class DemoFeedbackComponent {
  constructor(
    private confirm: ConfirmService,
    private snack: MatSnackBar,
  ) {}

  async openConfirm(): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Confirmar acción',
      message: 'Este es el diálogo compartido. Las acciones destructivas usan danger: true.',
      confirmText: 'Continuar',
      cancelText: 'Cancelar',
    });
    this.snack.open(ok ? 'Confirmado' : 'Cancelado', 'Cerrar', { duration: 2500 });
  }

  openToast(): void {
    this.snack.open('Snackbar de Demo-App', 'Cerrar', { duration: 2500 });
  }
}
