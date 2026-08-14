import { CommonModule } from '@angular/common';
import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { KeycloakAuthService } from '../services/keycloak-auth.service';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgxParticlesModule, NgParticlesService } from '@tsparticles/angular';
import { loadSlim } from '@tsparticles/slim';
import type { Container, ISourceOptions } from '@tsparticles/engine';

type Period = 'morning' | 'noon' | 'afternoon' | 'night';

function detectPeriod(): Period {
  const h = new Date().getHours();
  if (h >= 6  && h < 12) return 'morning';
  if (h >= 12 && h < 14) return 'noon';
  if (h >= 14 && h < 19) return 'afternoon';
  return 'night';
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, NgxParticlesModule],
  template: `
    <div class="login-root" [class.period-night]="period() === 'night'">
      <div class="login-bg">
        <ngx-particles
          [id]="'tsparticles'"
          [options]="particlesOptions"
          (particlesLoaded)="particlesLoaded($event)"
        ></ngx-particles>
      </div>

      <div class="login-card">
        <div class="login-header">
          <div class="login-icon">
            <mat-icon>lock_outline</mat-icon>
          </div>
          <h2 class="login-title">Iniciar sesión</h2>
          <p class="login-subtitle">
            {{ mockAuth ? 'Entrada local de prueba — sin Keycloak ni backend' : 'Accedé con tu cuenta de KairAccess' }}
          </p>
        </div>

        <div *ngIf="errorMessage()" class="form-error">
          <mat-icon>error_outline</mat-icon>
          <span>{{ errorMessage() }}</span>
        </div>

        <button
          mat-raised-button
          color="primary"
          type="button"
          [disabled]="isLoading()"
          (click)="onEnter()"
          class="submit-btn"
        >
          <mat-icon *ngIf="isLoading()" class="spin">sync</mat-icon>
          <mat-icon *ngIf="!isLoading()">login</mat-icon>
          <span>{{ mockAuth ? (isLoading() ? 'Entrando...' : 'Entrar a Demo-App') : (isLoading() ? 'Redirigiendo...' : 'Continuar con Keycloak') }}</span>
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      :host { display: contents; }

      .login-root {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: var(--space-4);
        overflow: hidden;
      }

      .login-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
        overflow: hidden;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #e8e2fa 0%, #fafaff 30%, #e0e7ff 60%, #f0f4ff 100%);
      }
      .period-night .login-bg {
        background: linear-gradient(135deg, #1a085a 0%, #2e1488 30%, #0f0f0f 60%, #1a1a22 100%);
      }
      .login-bg ::ng-deep canvas {
        display: block;
        width: 100% !important;
        height: 100% !important;
      }

      .login-card {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        width: min(400px, 100%);
        background: var(--color-surface);
        border-radius: var(--radius-xl);
        padding: var(--space-12) var(--space-10) var(--space-10);
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08), 0 8px 24px rgba(0, 0, 0, 0.06);
        animation: card-in 0.5s var(--ease-out);
        gap: var(--space-5);
      }

      .period-night .login-card {
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.2);
        border: 1px solid var(--color-border);
      }

      @keyframes card-in {
        from { opacity: 0; transform: translateY(16px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @media (prefers-reduced-motion: reduce) {
        .login-card { animation: none; }
        .login-bg { display: none; }
        .spin { animation: none; }
      }

      .login-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-3);
        margin-bottom: var(--space-2);
      }

      .login-icon {
        width: 56px;
        height: 56px;
        border-radius: var(--radius-lg);
        background: linear-gradient(135deg, var(--color-primary), var(--kairos-primary-dark));
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 16px rgba(67, 31, 199, 0.25);
      }
      .login-icon mat-icon {
        color: #fff;
        font-size: 26px;
        width: 26px;
        height: 26px;
      }

      .login-title {
        margin: 0;
        font-size: var(--text-xl);
        font-weight: var(--weight-semibold);
        color: var(--color-text);
        line-height: var(--leading-tight);
        text-align: center;
      }
      .login-subtitle {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--color-text-tertiary);
        text-align: center;
      }

      .full-width {
        width: 100%;
      }

      .form-error {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        width: 100%;
        color: var(--color-danger);
        font-size: var(--text-sm);
        padding: var(--space-3) var(--space-4);
        background: var(--color-danger-subtle);
        border-radius: var(--radius-md);
        box-sizing: border-box;
      }
      .form-error mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        flex-shrink: 0;
      }

      .submit-btn {
        width: 100%;
        height: 48px;
        font-size: var(--text-base);
        font-weight: var(--weight-semibold);
        letter-spacing: var(--tracking-wide);
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-2);
      }

      .spin {
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      @media (max-width: 480px) {
        .login-card {
          padding: var(--space-8) var(--space-6) var(--space-6);
        }
        .login-title {
          font-size: var(--text-lg);
        }
      }
    `,
  ],
})
export class LoginComponent implements OnInit, OnDestroy {
  readonly mockAuth = environment.mockAuth;
  isLoading = signal(false);
  errorMessage = signal('');
  period = signal<Period>(detectPeriod());
  private _container: Container | undefined;

  particlesOptions: ISourceOptions = {
    autoPlay: true,
    background: {
      color: { value: '#000000' },
      opacity: 0,
    },
    fpsLimit: 30,
    interactivity: {
      events: {
        onClick: { enable: false },
        onHover: { enable: true, mode: 'bubble' },
        resize: { enable: true },
      },
      modes: {
        bubble: {
          distance: 200,
          size: 4,
          duration: 2,
          opacity: 0.6,
        },
      },
    },
    particles: {
      number: { value: 100, density: { enable: true } },
      color: { value: '#431fc7' },
      shape: { type: 'circle' },
      opacity: {
        value: { min: 0.4, max: 0.9 },
        animation: { enable: true, speed: 0.5, sync: false },
      },
      size: {
        value: { min: 2, max: 5 },
        animation: { enable: true, speed: 1, sync: false },
      },
      links: {
        enable: true,
        distance: 130,
        color: '#431fc7',
        opacity: 0.5,
        width: 1.5,
      },
      move: {
        enable: true,
        speed: 0.8,
        direction: 'none',
        random: true,
        straight: false,
        outModes: { default: 'bounce' },
      },
    },
    detectRetina: false,
  };

  constructor(
    private keycloak: KeycloakAuthService,
    private auth: AuthService,
    private router: Router,
    private readonly particlesService: NgParticlesService,
  ) {}

  ngOnInit() {
    this.particlesService.init(async engine => {
      await loadSlim(engine);
    });
    if (!this.mockAuth) {
      void this.onEnter();
    }
  }

  ngOnDestroy() {
    this._container?.destroy();
  }

  particlesLoaded(container: Container | undefined) {
    this._container = container;
  }

  async onEnter() {
    if (this.isLoading()) return;
    this.isLoading.set(true);
    this.errorMessage.set('');
    if (this.mockAuth) {
      this.auth.enterLocalSession();
      await this.router.navigateByUrl('/');
      return;
    }
    try {
      await this.keycloak.startLogin();
    } catch {
      this.isLoading.set(false);
      this.errorMessage.set('No se pudo iniciar la autenticación. Intentá nuevamente.');
    }
  }
}
