import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * The error banner every list and detail screen shows when a load fails.
 *
 * Before this component existed the same markup and the same CSS recipe were
 * hand-copied into 25 files. That mattered for more than tidiness: the copied
 * palette (`#ffebee` / `#f44336` / `#d32f2f`) renders the message at a measured
 * 4.36:1 contrast ratio, which FAILS WCAG AA for normal text. The tokens below
 * measure 4.92:1 on the same background, so adopting this component is an
 * accessibility fix, not a refactor.
 *
 * Feed it the output of resolveListLoadError().
 */
@Component({
  selector: 'app-list-error',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="list-error">
      <mat-icon>error_outline</mat-icon> {{ message }}
    </div>
  `,
  styles: [
    `
      /* See list-header.component.ts: a structural wrapper host must not
         generate its own box, or every geometric measurement of the banner gets
         counted twice. */
      :host { display: contents; }

      /* The class name is a CONTRACT, not styling. 28 assertions across 15
         smoke specs locate '.list-error' to prove a screen loaded cleanly
         (page.locator('.list-error') toHaveCount 0). Renaming it turns the
         whole suite green for the wrong reason -- an empty locator matches
         nothing and passes. Keep the name even if the markup changes. */
      .list-error {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-3) var(--space-4);
        background: var(--color-danger-subtle);
        border: 1px solid var(--color-danger);
        border-radius: var(--radius-sm);
        color: var(--color-danger);
        margin-bottom: var(--space-4);
      }
    `,
  ],
})
export class ListErrorComponent {
  @Input() message = '';
}
