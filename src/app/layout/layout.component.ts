import { Component, OnDestroy, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  KAIROS_MENU_STRUCTURE,
  MenuSection,
} from '../common/interfaces/menu.interface';
import { HeaderComponent } from './header.component';
import { SidebarComponent } from './sidebar.component';

// Mobile cutoff for the off-canvas sidebar drawer. Below this the sidebar is
// drawn from the left edge over the content (see layout mobile styles); at or
// above it the sidebar is part of the normal flow. Kept as a constant so the
// header breakpoint and the drawer markup can never drift.
export const MOBILE_BREAKPOINT = 768;

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [HeaderComponent, SidebarComponent, RouterOutlet],
  template: `
    <div class="layout-root">
      <app-header
        [sidebarCollapsed]="sidebarCollapsed()"
        [isMobile]="isMobile()"
        (sidebarToggle)="toggleSidebar()"
        (mobileMenuOpen)="openSidebar()"
      ></app-header>
      @if (isMobile() && sidebarCollapsed()) {
        <div class="sidebar-backdrop" (click)="toggleSidebar()"></div>
      }
      <div class="layout-body">
        <app-sidebar
          [collapsed]="sidebarCollapsed() && !isMobile()"
          [sections]="menuSections"
          [isMobile]="isMobile()"
          [open]="sidebarCollapsed() && isMobile()"
          (navClose)="toggleSidebar()"
        ></app-sidebar>
        <main class="container" [class.collapsed]="sidebarCollapsed()">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      :host { display: contents; }

      .layout-root {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        background: var(--color-bg);
      }

      app-header {
        position: sticky;
        top: 0;
        z-index: var(--z-sticky);
      }

      .layout-body {
        display: flex;
        flex: 1 1 auto;
      }

      app-sidebar {
        flex-shrink: 0;
      }

      .container {
        flex: 1 1 auto;
        min-width: 0;
        background: var(--color-bg);
        padding: var(--space-6);
        transition: background-color var(--duration-base) var(--ease-in-out);
      }

      .sidebar-backdrop {
        position: fixed;
        inset: 0;
        top: var(--header-height);
        background: color-mix(in srgb, var(--color-border) 45%, transparent);
        z-index: var(--z-sticky);
        animation: backdropFade var(--duration-base) var(--ease-out);
      }

      @keyframes backdropFade {
        from { opacity: 0; }
        to   { opacity: 1; }
      }

      @media (max-width: 767.98px) {
        .layout-body {
          min-height: 0;
        }

        .container {
          width: 100%;
          padding: var(--space-4);
        }
      }
    `,
  ],
})
export class LayoutComponent implements OnDestroy {
  sidebarCollapsed = signal(false);
  menuSections: MenuSection[] = KAIROS_MENU_STRUCTURE.sections;

  readonly isMobile = signal<boolean>(false);

  private readonly media = window.matchMedia(
    `(max-width: ${MOBILE_BREAKPOINT - 0.02}px)`
  );

  constructor() {
    this.applyBreakpoint(this.media.matches);
    this.media.addEventListener('change', this.onBreakpointChange);
  }

  ngOnDestroy(): void {
    this.media.removeEventListener('change', this.onBreakpointChange);
  }

  private readonly onBreakpointChange = (event: MediaQueryListEvent) => {
    this.applyBreakpoint(event.matches);
  };

  private applyBreakpoint(mobile: boolean) {
    this.isMobile.set(mobile);
    if (!mobile) {
      this.sidebarCollapsed.set(false);
    }
  }

  toggleSidebar() {
    this.sidebarCollapsed.set(!this.sidebarCollapsed());
  }

  openSidebar() {
    this.sidebarCollapsed.set(true);
  }
}
