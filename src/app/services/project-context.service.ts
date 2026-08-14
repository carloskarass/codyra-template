import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { AuthService } from './auth.service';
import { PrivateCommunityApiService } from './private-community-api.service';
import { PrivateCommunityRef } from '../common/interfaces/auth.interface';

// SuperAdmin starts with an unresolved activeProject (null) that is only
// populated asynchronously by `GET /private-community` in
// `loadSuperAdminProjects()`. Per-tenant screens make a SINGLE request in
// ngOnInit; if it fires before that GET resolves, the interceptor emits with
// no X-Community-Id and the backend answers in unused/tenant-less bypass mode
// — the screen then shows data that "isn't the selected tenant" and never
// re-queries. `whenReady()` lets the interceptor hold such requests until the
// active project is resolved (race fix, design #548 follow-up).
const ACTIVE_PROJECT_ID_KEY = 'codyra_active_project_id';

/**
 * Role-gated "active privada" context (sdd/multi-tenant-privadas Slice 4,
 * WU-F3). Replaces the former mock service, which hardcoded 2 privadas with
 * real contact-email PII baked into source, plus a dead client-side
 * permission model (`hasPermission`/`determineAccessLevel`/etc.) that
 * nothing ever consumed -- the real gating is `roleGuard(AuthService.userRole)`.
 *
 * Behavior is split by role (decision #515: SuperAdmin is the ONLY
 * cross-tenant role):
 * - SuperAdmin: `userProjects` comes from a real `GET /private-community`
 *   call (`PrivateCommunityApiService`); the selector is usable
 *   (`canSwitchProject()` true) and the chosen active privada id is
 *   persisted so it survives a reload.
 * - Every other (bound) role: `userProjects` is a single-item list derived
 *   directly from `AuthService.boundPrivateCommunity` -- zero HTTP calls,
 *   `canSwitchProject()` false (no selector).
 *
 * Reactively re-derives this state via `effect()` whenever
 * `AuthService.isSuperAdmin()`/`boundPrivateCommunity()` change (login,
 * refresh, logout) -- this service is a root-provided singleton constructed
 * once, so it cannot rely on re-running its constructor on every auth
 * transition the way the original mock implementation implicitly did.
 *
 * SEAM (see `auth.interceptor.ts`, sdd/multi-tenant-privadas Slice 4, WU-F2):
 * `getActiveProject(): { id, ... } | null` MUST keep this exact read shape --
 * the interceptor depends on it with zero other coupling.
 */
@Injectable({
  providedIn: 'root',
})
export class ProjectContextService {
  private readonly auth = inject(AuthService);
  private readonly privateCommunityApi = inject(PrivateCommunityApiService);

  private readonly _activeProject = signal<PrivateCommunityRef | null>(null);
  private readonly _userProjects = signal<PrivateCommunityRef[]>([]);

  // Manual "future" so the interceptor can hold per-tenant requests until the
  // active project is RESOLVED (either a community id or a decided-null).
  // Rearmed on each auth transition; the current resolution snapshot is held
  // in `_resolveGeneration`/`_resolveValue`.
  private _resolvePromise: Promise<PrivateCommunityRef | null> | null = null;
  private _resolve!: (value: PrivateCommunityRef | null) => void;

  // Señales públicas de solo lectura
  activeProject = this._activeProject.asReadonly();
  userProjects = this._userProjects.asReadonly();

  constructor() {
    effect(() => {
      // Set up the resolution generation for the CURRENT identity, then
      // asynchronously resolve it once the active project is decided.
      // `rearmForIdentity()` (NOT a bare `armResolution()`) is used here
      // because this effect is zone-based and re-runs on many change-detection
      // ticks even when `isSuperAdmin()`/`boundPrivateCommunity()` are
      // constant. A bare rearm on every tick would invalidate an already-
      // RESOLVED generation, making `whenReady()` pend for the full 8s
      // interceptor timeout on a page reload (each per-tenant request waits,
      // and the fingerprint guard correctly refuses the re-fetch that would
      // otherwise resolve it again). Keying the rearm on the identity
      // fingerprint keeps one generation per identity change (login/refresh/
      // role-switch/logout) and never discards a finished resolution.
      this.rearmForIdentity();
      if (this.auth.isSuperAdmin()) {
        this.loadSuperAdminProjects();
      } else {
        this._fetchedFingerprint = '';
        this.applyBoundPrivateCommunity(this.auth.boundPrivateCommunity());
      }
    });
  }

  /**
   * Resolves once the active project is known for the current identity:
   * - A decided null for a SuperAdmin with NO privadas (nothing to scope to),
   * - The resolved id/ref for a SuperAdmin waiting on `GET /private-community`,
   * - The bound privada (or null) for every other role.
   *
   * Holds WITHOUT resolving until the background `GET /private-community`
   * responds, so the interceptor never emits per-tenant requests into the
   * tenant-less bypass mode. A new "generation" is armed whenever auth state
   * changes (the existing effect), so a login/logout/refresh starts a fresh wait.
   */
  whenReady(): Promise<PrivateCommunityRef | null> {
    const resolved = this._activeProject();
    // If already resolved (or decided-null), return immediately.
    if (this._isResolved) {
      return Promise.resolve(resolved);
    }
    if (!this._resolvePromise) {
      this.armResolution();
    }
    return this._resolvePromise!;
  }

  private _isResolved = false;

  // Identity fingerprint for which the current resolution generation was armed.
  // `''` means "no generation armed yet". Used by `rearmForIdentity()` to avoid
  // discarding a resolution on every zone-triggered effect re-run.
  private _armedIdentity = '';

  private armResolution(): void {
    this._isResolved = false;
    this._resolvePromise = new Promise<PrivateCommunityRef | null>((resolve) => {
      this._resolve = resolve;
    });
  }

  private rearmForIdentity(): void {
    const identity = this.identityFingerprint();
    if (this._armedIdentity === identity) {
      // Same identity: keep whatever state we have — pending stays pending,
      // resolved stays resolved. Never tear down a finished generation.
      return;
    }
    // Identity changed (or first run): start a fresh, unresolved generation.
    this._armedIdentity = identity;
    this.armResolution();
  }

  private resolveResolution(): void {
    if (!this._isResolved) {
      this._isResolved = true;
      this._resolve(this._activeProject());
    }
  }

  setActiveProject(project: PrivateCommunityRef): void {
    this._activeProject.set(project);
    this.resolveResolution();
    if (this.auth.isSuperAdmin()) {
      this.saveActiveProjectId(project.id);
    }
  }

  getActiveProject(): PrivateCommunityRef | null {
    return this._activeProject();
  }

  // Método para verificar si el usuario puede cambiar de proyecto. Solo
  // SuperAdmin cruza privadas (decisión #515) -- todos los demás roles
  // quedan atados a la suya y nunca ven el selector.
  canSwitchProject(): boolean {
    return this.auth.isSuperAdmin();
  }

  private applyBoundPrivateCommunity(
    privateCommunity: PrivateCommunityRef | null,
  ): void {
    this._userProjects.set(privateCommunity ? [privateCommunity] : []);
    this._activeProject.set(privateCommunity);
    this.resolveResolution();
    if (!privateCommunity) {
      // No bound privada to keep: the identity left or has none, so a
      // previously persisted cross-tenant id (a SuperAdmin's active privada
      // from an earlier session on this shared browser) must not survive to
      // silently leak into a future session.
      this.clearActiveProjectId();
    }
  }

  private _loadingProjects = false;
  private _currentFindCount = 0;
  // Fingerprint of the identity this service has already fetched projects for.
  // Under the zone-based root effect the callback can re-run on many change
  // ticks even though `isSuperAdmin()`/`boundPrivateCommunity()` are constant;
  // keying the fetch on the identity fingerprint (not on effect runs) stops the
  // thundering herd of identical `GET /private-community` calls while still
  // re-fetching on a genuine identity change (re-login, role switch).
  private _fetchedFingerprint = '';

  private loadSuperAdminProjects(): void {
    const fingerprint = this.identityFingerprint();
    if (this._loadingProjects || this._fetchedFingerprint === fingerprint) return;
    this._fetchedFingerprint = fingerprint;
    const id = ++this._currentFindCount;

    this._loadingProjects = true;
    this.privateCommunityApi.findAll().subscribe({
      next: (projects) => {
        if (id !== this._currentFindCount) return;
        this._loadingProjects = false;
        untracked(() => {
          this._userProjects.set(projects);
          const restoredId = this.readActiveProjectId();
          const restored = restoredId
            ? projects.find((p) => p.id === restoredId)
            : undefined;
          this._activeProject.set(restored ?? projects[0] ?? null);
          this.resolveResolution();
        });
      },
      error: () => {
        if (id !== this._currentFindCount) return;
        this._loadingProjects = false;
        untracked(() => {
          this._userProjects.set([]);
          this._activeProject.set(null);
          this.resolveResolution();
        });
      },
    });
  }

  private identityFingerprint(): string {
    const user = this.auth.currentUser();
    const role = user?.role ?? '';
    const sub = user?.sub ?? '';
    const bpcId = this.auth.boundPrivateCommunity()?.id ?? '';
    return `${role}|${sub}|${bpcId}`;
  }

  private saveActiveProjectId(id: string): void {
    try {
      localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
    } catch (error) {
      console.error('Error saving active project id to storage:', error);
    }
  }

  private readActiveProjectId(): string | null {
    try {
      return localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
    } catch (error) {
      console.error('Error reading active project id from storage:', error);
      return null;
    }
  }

  private clearActiveProjectId(): void {
    try {
      localStorage.removeItem(ACTIVE_PROJECT_ID_KEY);
    } catch (error) {
      console.error('Error clearing active project id from storage:', error);
    }
  }
}
