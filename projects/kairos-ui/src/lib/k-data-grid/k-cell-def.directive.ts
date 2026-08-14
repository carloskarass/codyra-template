import { Directive, Input, TemplateRef, inject } from '@angular/core';

/**
 * Context handed to a custom cell template.
 *
 *   $implicit -> the raw value of the cell (row[field])
 *   row       -> the whole row, for templates that need a sibling field
 *   field     -> the column key, so one template can serve several columns
 */
export interface KCellContext<T = unknown> {
  $implicit: unknown;
  row: T;
  field: string;
}

/**
 * Declares a custom renderer for one column of a `k-data-grid`.
 *
 * Without it the grid prints `row[field]` as plain text, which is why screens
 * that need a coloured status chip or an icon had to hand-roll their own
 * `mat-table` instead of using the shared grid. Opt-in and backwards
 * compatible: a column with no matching template keeps the text behaviour.
 *
 *   <k-data-grid [data]="rows" [columns]="cols">
 *     <ng-template kCellDef="status" let-value let-row="row">
 *       <span class="chip" [class]="'status-' + row.status">{{ value }}</span>
 *     </ng-template>
 *   </k-data-grid>
 */
@Directive({
  selector: '[kCellDef]',
  standalone: true,
})
export class KCellDef<T = unknown> {
  /** Column key this template renders, matching `columns[].field`. */
  @Input('kCellDef') field = '';

  /**
   * Type-only handle: bind it to a value of the row type and the template's
   * `row` becomes that type instead of `unknown`.
   *
   *   <ng-template kCellDef="status" [kCellDefRow]="rows()[0]" let-row="row">
   *
   * It is never read at runtime; it exists so TypeScript can infer `T`. Without
   * it `T` stays `unknown`, which is deliberate: the alternative is typing the
   * context as `any` the way Material's own `matCellDef` does, and a grid that
   * silently hands out `any` is how a renamed field becomes a blank cell in
   * production instead of a compile error.
   */
  @Input() kCellDefRow?: T;

  readonly template = inject<TemplateRef<KCellContext<T>>>(TemplateRef);

  /** Lets the template be type-checked against the context it receives. */
  static ngTemplateContextGuard<T>(
    _dir: KCellDef<T>,
    _ctx: unknown,
  ): _ctx is KCellContext<T> {
    return true;
  }
}
