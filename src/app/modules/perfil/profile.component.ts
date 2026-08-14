import { Component } from '@angular/core';
import { KTitle } from '@carloskarass/kairos-ui';
import { AuthService } from '../../services/auth.service';
import { roleLabel } from '../../shared/auth/role.enum';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [KTitle],
  template: `
    <div class="page">
      <k-title text="Perfil"></k-title>
      <dl class="card">
        <dt>Correo</dt>
        <dd>{{ auth.currentUser()?.email || '—' }}</dd>
        <dt>Rol</dt>
        <dd>{{ roleLabel(auth.userRole() ?? '') || '—' }}</dd>
      </dl>
    </div>
  `,
  styles: [
    `
      .card {
        display: grid;
        grid-template-columns: 8rem 1fr;
        gap: var(--space-2) var(--space-4);
        max-width: 480px;
        padding: var(--space-6);
        background: var(--color-surface);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-md);
      }
      dt {
        color: var(--color-text-secondary);
        font-weight: 600;
      }
      dd { margin: 0; }
    `,
  ],
})
export class ProfileComponent {
  readonly roleLabel = roleLabel;
  constructor(readonly auth: AuthService) {}
}
