import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { ProjectContextService } from '../services/project-context.service';
import { ThemeService } from '../services/theme.service';
import { AuthService } from '../services/auth.service';
import { ConfirmService } from '../shared/confirm/confirm.service';
import { roleLabel } from '../shared/auth/role.enum';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatMenuModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="header">
      <div class="branding">
        <button
          class="sidebar-toggle-btn"
          [class.is-open]="sidebarCollapsed"
          (click)="toggleSidebar()"
          [title]="sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'"
          [attr.aria-label]="sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'"
        >
          <span class="material-icons">{{ sidebarCollapsed ? 'menu_open' : 'menu' }}</span>
        </button>
        <img [src]="logoSrc" alt="Demo-App" class="logo" />
      </div>

      <div class="current-project" *ngIf="projectContext.activeProject() as project">
        <div class="project-info">
          <div class="project-name">{{ project.name }}</div>
          <div class="project-code">{{ project.code }}</div>
        </div>
      </div>

      <div class="header-options">
        <button
          type="button"
          class="icon-btn"
          (click)="toggleTheme()"
          [attr.aria-label]="theme.isDarkMode() ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
          [title]="theme.isDarkMode() ? 'Tema claro' : 'Tema oscuro'"
        >
          <span class="material-icons">{{ theme.isDarkMode() ? 'light_mode' : 'dark_mode' }}</span>
        </button>
        <button
          type="button"
          class="icon-btn"
          [matMenuTriggerFor]="profileMenu"
          title="Perfil"
          aria-label="Perfil"
          aria-haspopup="menu"
        >
          <span class="material-icons">account_circle</span>
        </button>
        <mat-menu #profileMenu="matMenu" xPosition="before" panelClass="profile-menu">
          <div class="profile-panel" (click)="$event.stopPropagation()">
            <div class="profile-avatar" aria-hidden="true">
              <span class="material-icons">account_circle</span>
            </div>
            <p class="profile-name">{{ auth.currentUser()?.email || 'Sin sesión' }}</p>
            <dl class="profile-fields">
              <div>
                <dt>Rol</dt>
                <dd>{{ roleLabel(auth.userRole() ?? '') || '—' }}</dd>
              </div>
              <div>
                <dt>Proyecto</dt>
                <dd>{{ projectContext.activeProject()?.name || '—' }}</dd>
              </div>
              <div>
                <dt>Código</dt>
                <dd>{{ projectContext.activeProject()?.code || '—' }}</dd>
              </div>
            </dl>
            <button mat-stroked-button color="primary" class="profile-logout" (click)="logout()">
              <mat-icon>logout</mat-icon>
              Cerrar sesión
            </button>
          </div>
        </mat-menu>
      </div>
    </header>
  `,
  styles: [
    `
      .header {
        --color-text-on-primary: #ffffff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: var(--color-primary);
        color: var(--color-text-on-primary);
        height: var(--header-height);
        padding: 0 var(--space-6) 0 0;
        box-shadow: var(--shadow-sm);
        gap: var(--space-6);
      }

      .branding {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        flex-shrink: 0;
      }

      .sidebar-toggle-btn,
      .icon-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        background: none;
        border: none;
        color: inherit;
        cursor: pointer;
        padding: var(--space-2);
        border-radius: var(--radius-md);
        width: 40px;
        height: 40px;
      }

      .sidebar-toggle-btn:hover,
      .icon-btn:hover {
        background: color-mix(in srgb, var(--color-text-on-primary) 15%, transparent);
      }

      .sidebar-toggle-btn:focus-visible,
      .icon-btn:focus-visible {
        outline: 2px solid var(--color-text-on-primary);
        outline-offset: 2px;
      }

      .logo {
        height: 40px;
        width: auto;
        max-width: 100%;
      }

      .current-project {
        flex: 1;
        display: flex;
        justify-content: center;
        min-width: 0;
      }

      .project-info {
        text-align: center;
      }

      .project-name {
        font-weight: 600;
        font-size: var(--text-lg);
        line-height: 1.2;
      }

      .project-code {
        font-size: var(--text-sm);
        color: color-mix(in srgb, var(--color-text-on-primary) 80%, transparent);
      }

      .header-options {
        display: flex;
        gap: var(--space-2);
        align-items: center;
        flex-shrink: 0;
        padding-right: var(--space-2);
      }

      .profile-panel {
        width: 280px;
        max-width: calc(100vw - 32px);
        padding: var(--space-5);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-3);
        color: var(--color-text);
        font-family: var(--font-family);
      }

      .profile-avatar .material-icons {
        font-size: 56px;
        width: 56px;
        height: 56px;
        color: var(--color-primary-text);
      }

      .profile-name {
        margin: 0;
        font-weight: 600;
        font-size: var(--text-base);
        text-align: center;
        word-break: break-all;
      }

      .profile-fields {
        margin: 0;
        width: 100%;
        display: grid;
        gap: var(--space-2);
      }

      .profile-fields > div {
        display: grid;
        grid-template-columns: 5.5rem 1fr;
        gap: var(--space-2);
        font-size: var(--text-sm);
      }

      .profile-fields dt {
        margin: 0;
        color: var(--color-text-secondary);
        font-weight: 600;
      }

      .profile-fields dd {
        margin: 0;
      }

      .profile-logout {
        width: 100%;
        margin-top: var(--space-2);
      }

      @media (max-width: 767.98px) {
        .current-project {
          display: none;
        }
        .logo {
          max-width: 28vw;
        }
      }
    `,
  ],
})
export class HeaderComponent {
  @Input() sidebarCollapsed = false;
  @Input() isMobile = false;
  @Output() sidebarToggle = new EventEmitter<void>();
  @Output() mobileMenuOpen = new EventEmitter<void>();

  readonly projectContext = inject(ProjectContextService);
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);

  readonly roleLabel = roleLabel;

  get logoSrc(): string {
    const file = this.sidebarCollapsed ? 'isotipo.png' : 'imagotipo.png';
    return `assets/images/branding/light/${file}`;
  }

  toggleSidebar(): void {
    if (this.isMobile) {
      this.mobileMenuOpen.emit();
      return;
    }
    this.sidebarToggle.emit();
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }

  async logout(): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Cerrar sesión',
      message: '¿Seguro que deseas cerrar tu sesión? Tendrás que iniciar sesión de nuevo para volver a entrar.',
      confirmText: 'Cerrar sesión',
      cancelText: 'Cancelar',
    });
    if (!confirmed) return;
    this.auth.logout();
  }
}
