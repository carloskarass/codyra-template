import { Directive, Input, OnDestroy, TemplateRef, ViewContainerRef } from '@angular/core';
import { inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

// Structural directive that conditionally renders its host content based on a
// single resolved (action, resource) permission (F11). Behavior is HIDE (the
// element and its subtree are removed from the DOM), not disable — matching
// the accepted design. SuperAdmin (structural escape hatch) always renders.
//
//   <button *appHasPermission="['manage','users']">Admin</button>
//   <button *appHasPermission="permissionPredicate">...</button>
//
// The guard resolves synchronously; permissions are loaded a single time by
// the authGuard on navigation, so nothing re-renders reactively here. If an
// anchor is ever placed outside a route that ran the authGuard, content stays
// hidden until `auth.can()` becomes true — the safe default.
@Directive({ selector: '[appHasPermission]', standalone: true })
export class HasPermissionDirective implements OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private hasView = false;

  @Input('appHasPermission')
  set permission(value: readonly [action: string, resource: string] | (() => boolean)) {
    const allowed =
      typeof value === 'function' ? value() : this.auth.can(value[0], value[1]);
    if (allowed && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!allowed && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }

  ngOnDestroy(): void {
    this.viewContainer.clear();
    this.hasView = false;
  }
}
