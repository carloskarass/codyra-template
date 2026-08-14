import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { KTitle } from '@carloskarass/kairos-ui';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterModule, KTitle, MatIconModule],
  template: `
    <div class="page">
      <k-title text="Dashboard"></k-title>
      <p class="lede">
        Bienvenido{{ email() ? ', ' + email() : '' }}. Esta es Demo-App, el sandbox del template Codyra.
      </p>
      <div class="cards">
        <a routerLink="/demo" class="card">
          <mat-icon>palette</mat-icon>
          <h2>Componentes</h2>
          <p>Catálogo de componentes disponibles y del backlog de UI.</p>
        </a>
        <a routerLink="/items" class="card">
          <mat-icon>inventory_2</mat-icon>
          <h2>Ítems</h2>
          <p>Ejemplo de listado + detalle (CRUD) con k-data-grid, estados compartidos y RBAC.</p>
        </a>
      </div>
    </div>
  `,
  styles: [
    `
      .page { max-width: 960px; }
      .lede {
        color: var(--color-text-secondary);
        margin: 0 0 var(--space-8);
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: var(--space-4);
      }
      .card {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        padding: var(--space-6);
        background: var(--color-surface);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-md);
        text-decoration: none;
        color: var(--color-text);
      }
      .card:hover {
        box-shadow: var(--shadow-lg);
      }
      .card h2 {
        margin: 0;
        font-size: var(--text-lg);
      }
      .card p {
        margin: 0;
        color: var(--color-text-secondary);
      }
      .card mat-icon {
        color: var(--color-primary-text);
      }
    `,
  ],
})
export class DashboardComponent {
  constructor(private auth: AuthService) {}

  email(): string {
    return this.auth.currentUser()?.email ?? '';
  }
}
