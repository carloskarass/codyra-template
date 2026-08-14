import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterModule } from '@angular/router';
import {
  KAIROS_MENU_STRUCTURE,
  MenuOption,
  MenuSection,
} from '../common/interfaces/menu.interface';
import { ProjectContextService } from '../services/project-context.service';
import { ThemeService } from '../services/theme.service';
import { AuthService } from '../services/auth.service';
import { PrivateCommunityRef } from '../common/interfaces/auth.interface';
import { canReadRoute } from '../shared/auth/read-access';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
  ],
  template: `
    <aside
      class="sidebar"
      [class.collapsed]="collapsed"
      [class.is-mobile]="isMobile"
      [class.open]="open"
    >
      <!-- Selector de Proyecto -->
      <div
        class="project-selector"
        *ngIf="!collapsed && projectContextService.canSwitchProject()"
      >
        <mat-form-field appearance="outline" class="project-select-field">
          <mat-label>Proyecto</mat-label>
          <input
            matInput
            type="text"
            placeholder="Buscar proyecto..."
            [matAutocomplete]="projectAuto"
            [value]="projectSearchText()"
            (input)="onProjectSearch($any($event.target).value)"
            (focus)="onProjectSearch('')"
          />
          <mat-autocomplete #projectAuto="matAutocomplete" (optionSelected)="onProjectOptionSelected($event.option.value)" [displayWith]="projectDisplayWith">
            <mat-option *ngFor="let project of filteredProjects()" [value]="project">
              <div class="project-option">
                <div class="project-name">{{ project.name }}</div>
                <div class="project-code">{{ project.code }}</div>
              </div>
            </mat-option>
          </mat-autocomplete>
          <mat-icon matSuffix>business</mat-icon>
        </mat-form-field>
      </div>

      <!-- Información del proyecto si no puede cambiar o está colapsado -->
      <div
        class="current-project"
        *ngIf="
          (!projectContextService.canSwitchProject() || collapsed) &&
          projectContextService.activeProject()
        "
      >
        <div
          class="project-icon"
          *ngIf="collapsed"
          title="{{ projectContextService.activeProject()?.name }}"
        >
          <span class="material-icons">business</span>
        </div>
        <div class="project-info" *ngIf="!collapsed">
          <div class="project-name">
            {{ projectContextService.activeProject()?.name }}
          </div>
          <div class="project-code">
            {{ projectContextService.activeProject()?.code }}
          </div>
        </div>
      </div>

      <nav>
        <ng-container *ngFor="let section of visibleSections()">
          <h3 class="section-title" *ngIf="section.title && !collapsed">
            {{ section.title }}
          </h3>
          <ul>
            <li *ngFor="let option of section.options" class="menu-item">
              <!-- Elemento padre del menú -->
              <div
                class="menu-parent"
                [class.has-children]="
                  option.children && option.children.length > 0
                "
                [class.expanded]="isExpanded(option)"
              >
                <!-- Si tiene hijos, es un menú expandible -->
                <!-- A button, not an anchor: this toggles a submenu and never
                     navigates. As an <a> without href it was not in the tab
                     order at all, so the submenu could not be opened by
                     keyboard. <button> gives tab order, Enter, Space (without
                     scrolling the page) and role=button for free. -->
                <button
                  type="button"
                  *ngIf="
                    option.children && option.children.length > 0;
                    else singleMenuItem
                  "
                  (click)="toggleSubmenu(option)"
                  class="parent-link"
                  [class.active]="isParentActive(option)"
                  [attr.aria-current]="isParentActive(option) ? 'true' : null"
                  [attr.aria-expanded]="isExpanded(option)"
                  [attr.aria-controls]="
                    isExpanded(option) && !collapsed
                      ? 'submenu-' + option.id
                      : null
                  "
                  [title]="collapsed ? option.label : ''"
                >
                  <span class="material-icons">{{ option.icon }}</span>
                  <span class="label" *ngIf="!collapsed">{{
                    option.label
                  }}</span>
                  <span class="material-icons expand-icon" *ngIf="!collapsed">
                    {{ isExpanded(option) ? 'expand_less' : 'expand_more' }}
                  </span>
                </button>

                <!-- Si no tiene hijos, es un enlace directo o placeholder -->
                <ng-template #singleMenuItem>
                  <!-- Placeholder deshabilitado (feature sin backend) -->
                  <span
                    *ngIf="option.disabled; else enabledLink"
                    class="single-link disabled"
                    aria-disabled="true"
                  >
                    <span class="material-icons">{{ option.icon }}</span>
                    <span class="label" *ngIf="!collapsed">{{
                      option.label
                    }}</span>
                  </span>

                  <!-- Enlace activo -->
                  <ng-template #enabledLink>
                    <a
                      [routerLink]="option.route"
                      routerLinkActive="active"
                      ariaCurrentWhenActive="page"
                      class="single-link"
                      (click)="closeIfMobile()"
                      [title]="collapsed ? option.label : ''"
                    >
                      <span class="material-icons">{{ option.icon }}</span>
                      <span class="label" *ngIf="!collapsed">{{
                        option.label
                      }}</span>
                    </a>
                  </ng-template>
                </ng-template>
              </div>

              <!-- Submenú -->
              <ul
                *ngIf="
                  option.children &&
                  option.children.length > 0 &&
                  isExpanded(option) &&
                  !collapsed
                "
                class="submenu"
                [id]="'submenu-' + option.id"
              >
                <li *ngFor="let child of option.children" class="submenu-item">
                  <span
                    *ngIf="child.disabled; else enabledChild"
                    class="submenu-link disabled"
                    aria-disabled="true"
                  >
                    <span
                      class="material-icons submenu-icon"
                      *ngIf="child.icon"
                      >{{ child.icon }}</span
                    >
                    <span class="submenu-label">{{ child.label }}</span>
                  </span>
                  <ng-template #enabledChild>
                    <a
                      [routerLink]="child.route"
                      routerLinkActive="active"
                      ariaCurrentWhenActive="page"
                      class="submenu-link"
                      (click)="closeIfMobile()"
                    >
                      <span
                        class="material-icons submenu-icon"
                        *ngIf="child.icon"
                        >{{ child.icon }}</span
                      >
                      <span class="submenu-label">{{ child.label }}</span>
                    </a>
                  </ng-template>
                </li>
              </ul>
            </li>
          </ul>
        </ng-container>
      </nav>
    </aside>
  `,
  styles: [
    `
      .sidebar {
        background: var(--color-surface);
        width: var(--sidebar-width);
        min-width: 72px;
        transition: width var(--duration-base) var(--ease-out),
                    background-color var(--duration-base) var(--ease-in-out);
        position: sticky;
        top: var(--header-height);
        height: calc(100vh - var(--header-height));
        box-shadow: 2px 0 12px rgba(0, 0, 0, 0.06);
        overflow-y: auto;
        overflow-x: hidden;
        display: flex;
        flex-direction: column;
        border-right: 1px solid var(--color-border);
      }
      .sidebar.collapsed {
        width: 72px;
      }

      .sidebar.collapsed nav {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: var(--space-2);
      }

      .sidebar.collapsed .menu-item {
        width: 100%;
        display: flex;
        justify-content: center;
      }

      .sidebar.collapsed .parent-link,
      .sidebar.collapsed .single-link {
        justify-content: center;
        padding: var(--space-3);
        /* The 4px gutter reserved on every item is inside the fixed 48px box
           (box-sizing: border-box), so it would push the icon 2px off the
           centre of its hover chip. Give the 4px back on the left. */
        padding-left: calc(var(--space-3) - 4px);
        margin: 2px auto;
        width: 48px;
        height: 48px;
        border-radius: var(--radius-lg);
      }

      .sidebar.collapsed .parent-link .material-icons,
      .sidebar.collapsed .single-link .material-icons {
        margin: 0;
        font-size: 26px;
        line-height: 1;
      }

      /* Collapsed mode has no label and its icons are already primary, so tint
         alone would be colour-alone. The inset ring is the non-colour cue, and
         it uses --color-primary-text for the same reason the bar does: the fill
         token measured 2.31:1 against the dark surface. */
      .sidebar.collapsed .parent-link.active,
      .sidebar.collapsed .single-link.active {
        border-left-color: transparent;
        box-shadow: inset 0 0 0 2px var(--color-primary-text);
      }

      .sidebar.collapsed .has-children.expanded .submenu {
        display: none;
      }

      .sidebar.collapsed .section-title {
        width: 100%;
        text-align: center;
        margin: 0;
        padding: var(--space-3) 0 0;
        font-size: 0;
        line-height: 0;
        height: 1px;
        position: relative;
      }

      .sidebar.collapsed .section-title::after {
        content: '';
        display: block;
        width: 28px;
        height: 1px;
        background: var(--color-border);
        margin: 0 auto;
      }

      .sidebar.collapsed .label,
      .sidebar.collapsed .expand-icon,
      .sidebar.collapsed .submenu,
      .sidebar.collapsed .project-info {
        display: none;
      }

      .sidebar.collapsed .parent-link[title]:hover::after,
      .sidebar.collapsed .single-link[title]:hover::after {
        content: attr(title);
        position: absolute;
        left: calc(100% + 12px);
        top: 50%;
        transform: translateY(-50%);
        background: hsl(240 10% 16%);
        color: #fff;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 13px;
        white-space: nowrap;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
        z-index: 300;
        pointer-events: none;
        border: 1px solid hsl(240 6% 25%);
      }

      .sidebar.collapsed .project-selector {
        padding: var(--space-2);
        display: flex;
        justify-content: center;
      }

      .sidebar.collapsed .project-select-field {
        display: none;
      }

      .sidebar.collapsed .current-project {
        padding: var(--space-2);
        justify-content: center;
      }

      .sidebar {
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, var(--color-primary) 20%, transparent) transparent;
      }
      .sidebar::-webkit-scrollbar {
        width: 3px;
      }
      .sidebar::-webkit-scrollbar-track {
        background: transparent;
        margin: var(--space-1) 0;
      }
      .sidebar::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, var(--color-primary) 15%, transparent);
        border-radius: 99px;
        border: 1px solid color-mix(in srgb, var(--color-primary) 8%, transparent);
        min-height: 40px;
      }
      .sidebar::-webkit-scrollbar-thumb:hover {
        background: color-mix(in srgb, var(--color-primary) 30%, transparent);
      }

      .project-selector {
        padding: var(--space-3) var(--space-4);
        border-bottom: 1px solid var(--color-border);
        flex-shrink: 0;
      }

      .project-select-field {
        width: 100%;
      }

      .project-select-field ::ng-deep .mat-mdc-form-field-outline {
        color: color-mix(in srgb, var(--color-primary) 30%, transparent) !important;
      }

      .project-select-field ::ng-deep .mat-mdc-form-field-outline-thick {
        color: var(--color-primary-text) !important;
      }

      .project-select-field ::ng-deep .mdc-floating-label {
        color: var(--color-text-muted) !important;
      }

      .project-select-field ::ng-deep .mdc-floating-label--float-above {
        color: var(--color-primary-text) !important;
      }

      .project-option {
        padding: var(--space-1) 0;
      }

      .project-name {
        font-weight: 500;
        font-size: var(--text-sm);
        line-height: 1.2;
      }

      .project-code {
        font-size: var(--text-xs);
        color: var(--color-text-muted);
        margin-top: var(--space-0);
      }

      .current-project {
        padding: var(--space-3) var(--space-4);
        border-bottom: 1px solid var(--color-border);
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* No colour here on purpose: the only child is a .material-icons span,
         which declares its own colour, so a colour set on this wrapper reaches
         nothing. See the cascade note above .parent-link.active. */
      .project-icon {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .project-icon .material-icons {
        font-size: var(--text-3xl);
      }

      .project-info {
        text-align: center;
      }

      /* --color-primary-text, no --color-primary: el primero es el primario
         pensado para ESCRIBIR y en modo oscuro se aclara para cumplir
         contraste. Con --color-primary este nombre daba 2.31:1 sobre la
         superficie de la tarjeta, medido con axe en las siete pantallas
         auditadas -- aparece en todas porque vive en el shell. */
      .project-info .project-name {
        font-weight: 600;
        font-size: var(--text-sm);
        line-height: 1.2;
        color: var(--color-primary-text);
        margin-bottom: var(--space-1);
      }

      .project-info .project-code {
        font-size: var(--text-xs);
        color: var(--color-text-muted);
      }

      nav {
        flex: 1;
        overflow-y: auto;
      }

      nav ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }

      .menu-item {
        margin: 0;
      }

      .menu-parent {
        position: relative;
      }

      .parent-link,
      .single-link {
        display: flex;
        align-items: center;
        gap: var(--space-4);
        /* .parent-link is a <button>, .single-link an <a>: strip the UA button
           chrome so the two render identically. font: inherit is load-bearing --
           .label sets size and weight but NOT family, so without it the label
           would fall back to the UA button font on the parent rows only. */
        background: none;
        border: 0;
        font: inherit;
        text-align: left;
        /* A <button> shrink-wraps to its content even at display:flex, so
           without this the parent rows sized to their label and overflowed the
           sidebar (measured 309px against the anchors' 243px). This reproduces
           exactly what width:auto gives a block-level box: containing block
           minus the horizontal margins. */
        width: calc(100% - var(--space-2) * 2);
        /* The 4px gutter is reserved on EVERY item, active or not. Compensating
           for the active border with margin/padding, as this used to, moved the
           label 4px right on every navigation. */
        border-left: 4px solid transparent;
        padding: var(--space-3) var(--space-4);
        margin: 2px var(--space-2);
        text-decoration: none;
        border-radius: var(--radius-md);
        transition: background var(--duration-fast) var(--ease-out),
                    color var(--duration-fast) var(--ease-out),
                    border-color var(--duration-fast) var(--ease-out);
        color: var(--color-text);
        cursor: pointer;
        position: relative;
      }

      .parent-link:hover,
      .single-link:hover {
        background: color-mix(in srgb, var(--color-primary) 8%, transparent);
      }

      /* --color-primary-text, not --color-primary: at 2.31:1 in dark this ring
         was the least visible thing in the component, on the one cue a keyboard
         user has to know where they are. It now renders on .parent-link too --
         that element used to be an <a> with no href, so it was absent from the
         tab order entirely and this ring could never appear on it. */
      .parent-link:focus-visible,
      .single-link:focus-visible {
        outline: 2px solid var(--color-primary-text);
        outline-offset: -2px;
      }

      /* ── READ THIS BEFORE CHANGING ANY ROW-LEVEL PROPERTY ──────────────
         A declaration on the CHILD element beats a value inherited from the
         row, no matter how specific the row selector looks. Specificity only
         breaks ties between rules matching the SAME element; it never lets a
         parent out-rank a declaration made on the child. This file was bitten
         three separate times by exactly that:

           - row font-weight: 700   lost to  .label { font-weight: 500 }
           - row colour             lost to  .material-icons { color: ... }
           - .submenu-icon colour   lost to  .material-icons (later, equal
                                             specificity, so it wins the tie)
           - .project-icon colour   lost to  .material-icons on its only child
                                             (deleted; it governed nothing)

         Each one looked like it worked and silently did nothing. If you set a
         property on .parent-link / .single-link / .submenu-link and expect the
         icon or the label to pick it up, go and check whether .label,
         .material-icons, .submenu-icon or .submenu-label already declares it.
         If it does, set it there instead -- and measure, do not assume.
         ───────────────────────────────────────────────────────────────────

         Four cues, two of them non-colour: the left bar (shape) and the weight
         (typography) are what carry WCAG 1.4.1 here.

         The weight lives on .label, NOT on the row -- do not "simplify" it back
         up. The base rule .label { font-weight: 500 } is a declaration on the
         element itself, so it beats anything the row hands down by inheritance:
         with the 700 on the row the label measured 500 -> 500 and the bold cue
         reached no text at all. On the row it also faux-bolded the
         .material-icons ligature, which widened it and pushed the label 4.45px
         right -- the exact shift this rule was rewritten to remove. That only
         stayed hidden because Google's icon stylesheet declares
         .material-icons { font-weight: normal }; on the row, the fix depended
         on a third party's CSS.

         --color-primary-text, NOT --color-primary: the second is a FILL colour.
         In dark mode it is #6547d2 on a #2a2a2a surface -- measured 2.11:1 for
         the label and 2.31:1 for the bar, failing 1.4.3 and 1.4.11. The text
         token lightens to #a996ec in dark (5.15:1) and is the same value as
         --color-primary in light, so no theme-scoped override is needed. This
         is the same trap already documented ~60 lines above on
         .project-info .project-name, which measured the identical 2.31:1: the
         fill token has now caught two elements in this one file.

         The gradient, the three-layer box-shadow, both text-shadows, the
         ::before overlay, the scale and the icon drop-shadow are gone: none of
         them helped find the active item, and the scale rendered its label on
         fractional pixels. The active-icon colour rule was a no-op -- the base
         .material-icons rule already sets it. */
      .parent-link.active,
      .single-link.active {
        background: color-mix(in srgb, var(--color-primary) 14%, transparent);
        border-left-color: var(--color-primary-text);
        color: var(--color-primary-text);
      }

      .parent-link.active .label,
      .single-link.active .label {
        font-weight: 700;
      }

      .section-title {
        margin: var(--space-4) var(--space-4) var(--space-1);
        padding: 0;
        font-size: var(--text-xs);
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--color-text-tertiary);
      }

      .single-link.disabled,
      .submenu-link.disabled {
        cursor: not-allowed;
        opacity: 0.45;
        pointer-events: none;
      }

      .single-link.disabled:hover,
      .submenu-link.disabled:hover {
        background: transparent;
      }

      .expand-icon {
        margin-left: auto;
        font-size: var(--text-xl) !important;
        transition: transform var(--duration-fast) var(--ease-out);
      }

      .has-children.expanded .expand-icon {
        transform: rotate(180deg);
      }

      .submenu {
        background: color-mix(in srgb, var(--color-primary) 4%, transparent);
        margin: 0 0 4px;
        padding: var(--space-1) 0 var(--space-1) var(--space-8);
        list-style: none;
        border-left: 2px solid color-mix(in srgb, var(--color-primary) 15%, transparent);
        margin-left: var(--space-6);
        border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      }

      .submenu-item {
        margin: 0;
      }

      .submenu-link {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-2) var(--space-3);
        margin: 1px 0;
        text-decoration: none;
        color: var(--color-text-secondary);
        transition: background var(--duration-fast) var(--ease-out),
                    color var(--duration-fast) var(--ease-out);
        font-size: var(--text-sm);
        border-radius: var(--radius-sm);
      }

      /* background stays on --color-primary (it IS a fill), colour moves to
         --color-primary-text. Measured 2.14:1 in dark before the split. */
      .submenu-link:hover {
        background: color-mix(in srgb, var(--color-primary) 10%, transparent);
        color: var(--color-primary-text);
      }

      .submenu-link:focus-visible {
        outline: 2px solid var(--color-primary-text);
        outline-offset: -2px;
      }

      /* Same split. This one measured 2.10:1 in dark -- the worst ratio in the
         component, on the text people actually read. .submenu-label declares no
         colour of its own, so it inherits this and the fix reaches it. */
      .submenu-link.active {
        background: color-mix(in srgb, var(--color-primary) 12%, transparent);
        color: var(--color-primary-text);
        font-weight: 600;
      }

      /* NOTE: this color declaration is dead. .submenu-icon and .material-icons
         are both single-class selectors, and .material-icons is declared later,
         so it wins and these icons render primary, not muted. The font-size
         !important right above is the same collision, already patched for size
         but never for colour. Left as-is deliberately: reviving it would repaint
         submenu icons in BOTH themes, which is a design change, not a contrast
         fix. Flagged so the next reader does not "fix" it by accident. */
      .submenu-icon {
        font-size: var(--text-lg) !important;
        color: var(--color-text-muted);
      }

      /* Overrides the base .material-icons rule, so it needs the same
         fill-vs-foreground split or active submenu icons stay at the failing
         dark ratio. */
      .submenu-link.active .submenu-icon {
        color: var(--color-primary-text);
      }

      .submenu-label {
        font-weight: 400;
      }

      /* Every icon in this component lands here: the project header icon, the
         nav-row icons, the expand chevron and the submenu icons. --color-primary
         is a FILL token and measured 2.31:1 against the dark surface on all of
         them, failing 1.4.11. --color-primary-text is the same value in light
         (both resolve to --kairos-primary) so this is a no-op there, and
         lightens to #a996ec in dark. Third element in this file caught by the
         fill-vs-foreground split. */
      .material-icons {
        font-size: var(--text-3xl);
        color: var(--color-primary-text);
        transition: color var(--duration-fast) var(--ease-out);
      }

      .label {
        font-size: var(--text-base);
        font-weight: 500;
        transition: color var(--duration-fast) var(--ease-out);
      }

      /* ── Off-canvas drawer (mobile) ─────────────────── */
      @media (max-width: 767.98px) {
        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          height: 100vh;
          width: var(--sidebar-width);
          z-index: calc(var(--z-sticky) + 10);
          transform: translateX(-100%);
          transition: transform var(--duration-base) var(--ease-out);
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
        }

        .sidebar.open {
          transform: translateX(0);
        }
      }
    `,
  ],
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Input() isMobile = false;
  @Input() open = false;
  @Input() sections: MenuSection[] = KAIROS_MENU_STRUCTURE.sections;
  @Output() navClose = new EventEmitter<void>();

  private readonly auth = inject(AuthService);

  // Role-filtered menu structure. Driven by the shared READ_ACCESS map (via
  // canReadRoute) so the sidebar and the route roleGuards can never drift.
  // Recomputes reactively when the authenticated role changes (zoneless-safe).
  readonly visibleSections = computed<MenuSection[]>(() =>
    this.filterByRole(this.sections, this.auth.userRole())
  );

  // Submenu expand state lives here, NOT on the option objects: under zoneless
  // change detection plain-property mutation would not trigger CD, and the
  // visibleSections computed clones parent options anyway (so any `expanded`
  // flag mutated on a clone would be discarded on the next recompute).
  readonly expandedIds = signal<ReadonlySet<string>>(new Set());

  private readonly router = inject(Router);

  // Search box for the tenant (project) selector. Holds the free-text filter
  // typed in the autocomplete and exposes the projects filtered by it. The
  // input keeps showing the active tenant's name until the user types.
  private readonly projectFilter = signal('');
  private readonly suppressSearchSync = signal(false);
  readonly projectSearchText = computed(() => {
    if (this.suppressSearchSync()) return this.projectFilter();
    return this.projectContextService.activeProject()?.name ?? '';
  });

  readonly filteredProjects = computed(() => {
    const query = this.projectFilter().trim().toLowerCase();
    const projects = this.projectContextService.userProjects();
    if (!query) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.code.toLowerCase().includes(query)
    );
  });

  projectDisplayWith(project: PrivateCommunityRef | null): string {
    return project?.name ?? '';
  }

  onProjectSearch(query: string): void {
    this.projectFilter.set(query);
    this.suppressSearchSync.set(true);
  }

  onProjectOptionSelected(project: PrivateCommunityRef): void {
    this.suppressSearchSync.set(false);
    this.projectFilter.set('');
    this.onProjectChange(project.id);
  }

  constructor(
    public themeService: ThemeService,
    public projectContextService: ProjectContextService
  ) {}

  private filterByRole(
    sections: MenuSection[],
    role: string | null
  ): MenuSection[] {
    return sections
      .map((section) => {
        const options = section.options
          .filter((option) =>
            option.children && option.children.length > 0
              ? true
              : canReadRoute(option.route, role)
          )
          .map((option) =>
            option.children && option.children.length > 0
              ? {
                  ...option,
                  children: option.children.filter((child) =>
                    canReadRoute(child.route, role)
                  ),
                }
              : option
          )
          // Drop parents whose children all got filtered out.
          .filter(
            (option) =>
              !(option.children && option.children.length === 0)
          );
        return { ...section, options };
      })
      // Drop sections left with no visible options.
      .filter((section) => section.options.length > 0);
  }

  isExpanded(option: MenuOption): boolean {
    return this.expandedIds().has(option.id);
  }

  onProjectChange(projectId: string): void {
    const projects = this.projectContextService.userProjects();
    const selectedProject = projects.find((p) => p.id === projectId);

    if (!selectedProject) return;

    // No-op if the user re-picks the already-active tenant: nothing to reload.
    if (selectedProject.id === this.projectContextService.activeProject()?.id) return;

    this.projectContextService.setActiveProject(selectedProject);

    // Tenant switch must refresh the currently mounted screen. Per-tenant
    // list/detail components fetch once in ngOnInit and scope their requests
    // only through the interceptor's X-Community-Id header — updating the
    // active-project signal alone leaves the old tenant's data on screen.
    // Same-URL navigation is skipped by default, so we re-navigate to the
    // same URL. app.config.ts enables onSameUrlNavigation:'reload' globally
    // AND a NonReuseRouteStrategy that returns false from shouldReuseRoute,
    // which forces the active route to remount and re-run ngOnInit under the
    // newly selected tenant's community id on Angular 20+.
    const currentUrl = this.router.url;
    if (currentUrl) {
      this.router.navigateByUrl(currentUrl);
    }
  }

  toggleSubmenu(option: MenuOption): void {
    if (!option.children?.length) return;
    if (this.collapsed) {
      this.expandedIds.set(new Set());
      return;
    }
    const next = new Set(this.expandedIds());
    if (next.has(option.id)) {
      next.delete(option.id);
    } else {
      next.add(option.id);
    }
    this.expandedIds.set(next);
  }

  closeIfMobile() {
    if (this.isMobile) {
      this.navClose.emit();
    }
  }

  isParentActive(option: MenuOption): boolean {
    if (!option.children) return false;

    return option.children.some((child) => {
      if (!child.route) return false;
      return this.router.isActive(child.route, {
        paths: 'subset',
        queryParams: 'subset',
        fragment: 'ignored',
        matrixParams: 'ignored',
      });
    });
  }
}
