import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule, MatIconModule],
  template: `
    <div class="access-denied">
      <mat-icon>block</mat-icon>
      <h1>Acceso no disponible</h1>
      <p>No tienes permiso para ver esta sección.</p>
      <a routerLink="/dashboard">Volver al inicio</a>
    </div>
  `,
  styles: [
    `
      .access-denied {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 3rem 1rem;
        text-align: center;
      }
      .access-denied mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: var(--color-text-tertiary);
      }
      .access-denied a {
        color: var(--color-primary-text);
      }
    `,
  ],
})
export class AccessDeniedComponent {}
