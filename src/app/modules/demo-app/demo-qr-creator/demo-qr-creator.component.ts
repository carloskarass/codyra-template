import { Component, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KQrCode } from '@carloskarass/kairos-ui';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-demo-qr-creator',
  standalone: true,
  imports: [FormsModule, KQrCode, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  template: `
    <section class="section">
      <h2>k-qr-code — creador de QR</h2>
      <p class="lede">
        Genera un QR real y escaneable (librería <code>qrcode</code>, no un placeholder SVG) a
        partir de cualquier texto. Portado de KairAccessFrontEnd a la librería compartida para
        que próximos proyectos lo reutilicen sin recrearlo.
      </p>
      <div class="qr-creator">
        <mat-form-field class="qr-input">
          <mat-label>Contenido del QR</mat-label>
          <input matInput [(ngModel)]="qrValue" name="qrValue" />
        </mat-form-field>
        <k-qr-code [value]="qrValue" [size]="200"></k-qr-code>
        <button mat-stroked-button color="primary" (click)="qrCode?.download('demo-app-qr.png')">
          <mat-icon>download</mat-icon>
          Descargar PNG
        </button>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .lede { color: var(--color-text-secondary); margin: 0 0 var(--space-6); max-width: 62ch; line-height: var(--leading-normal); }
      .qr-creator { display: flex; flex-direction: column; align-items: center; gap: var(--space-4); padding: var(--space-6); background: var(--color-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); max-width: 360px; }
      .qr-input { width: 100%; }
    `,
  ],
})
export class DemoQrCreatorComponent {
  qrValue = 'https://codyra.com.mx';
  @ViewChild(KQrCode) qrCode?: KQrCode;
}
