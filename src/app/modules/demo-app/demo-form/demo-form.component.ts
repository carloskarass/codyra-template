import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-demo-form',
  standalone: true,
  imports: [FormsModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule],
  template: `
    <section class="section">
      <h2>Formulario</h2>
      <form class="form-grid">
        <mat-form-field>
          <mat-label>Nombre</mat-label>
          <input matInput [(ngModel)]="formName" name="name" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>Estado</mat-label>
          <mat-select [(ngModel)]="formStatus" name="status">
            <mat-option value="Active">Activo</mat-option>
            <mat-option value="Inactive">Inactivo</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-checkbox [(ngModel)]="formCheck" name="check">Notificar al guardar</mat-checkbox>
        <mat-slide-toggle [(ngModel)]="formToggle" name="toggle">Activo</mat-slide-toggle>
      </form>
    </section>
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-6); max-width: 640px; }
      @media (max-width: 768px) {
        .form-grid { grid-template-columns: 1fr; }
      }
    `,
  ],
})
export class DemoFormComponent {
  formName = 'Pórtico norte';
  formStatus = 'Active';
  formCheck = true;
  formToggle = true;
}
