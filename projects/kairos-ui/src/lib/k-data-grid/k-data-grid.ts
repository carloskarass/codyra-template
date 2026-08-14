import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  QueryList,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  ViewEncapsulation,
  Injector,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTable, MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { KCellContext, KCellDef } from './k-cell-def.directive';

@Component({
  selector: 'k-data-grid',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatTooltipModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    DragDropModule,
  ],
  templateUrl: './k-data-grid.html',
  styleUrls: ['./k-data-grid.css'],
  encapsulation: ViewEncapsulation.None, // Permitir que los estilos globales afecten el componente
})
export class KDataGrid<T = unknown> implements AfterViewInit, OnInit, OnChanges {
  dropColumn(event: CdkDragDrop<string[]>) {
    moveItemInArray(
      this.displayedColumns,
      event.previousIndex,
      event.currentIndex
    );
  }
  @Input() data: T[] = [];
  @Input() columns: { field: string; label: string }[] = [];
  @Input() pageSize = 10;

  /**
   * Optional map of field -> value rendered in a footer row (grand totals).
   * Omit it and no footer row is emitted at all, so existing grids are
   * unaffected.
   */
  @Input() footer: Record<string, string | number> | null = null;

  /**
   * Marks rows as interactive: pointer cursor, keyboard focusable, and Enter
   * fires `rowClick`. Off by default so a grid without a row action never
   * advertises one.
   */
  @Input() rowClickable = false;

  /**
   * Per-row class hook, e.g. to flag rows that need attention.
   * Returns a class name (or several, space separated) for the given row.
   */
  @Input() rowClass: ((row: T) => string) | null = null;

  /** Emitted when a row is activated, by click or by Enter. */
  @Output() rowClick = new EventEmitter<T>();
  /**
   * actions: [{ name: string, icon?: string, label?: string, color?: string }]
   */
  @Input() actions: {
    name: string;
    icon?: string;
    label?: string;
    color?: string;
  }[] = [];
  /**
   * Emite el nombre de la acción y el row
   */
  @Output() action = new EventEmitter<{ action: string; row: T }>();

  displayedColumns: string[] = [];
  dataSource = new MatTableDataSource<T>([]);

  /** Custom cell renderers declared by the consumer, keyed by column field. */
  @ContentChildren(KCellDef) cellDefs?: QueryList<KCellDef>;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatTable) private table?: MatTable<T>;

  /**
   * Cuantas acciones se muestran sueltas en modo compacto; el resto se agrupa
   * bajo un menu. Con 1, la celda pasa de 3x48 a 2x48 (la accion principal mas
   * el disparador del menu).
   */
  @Input() compactInlineActions = 1;

  /**
   * MODO COMPACTO: por debajo de 700px de ancho.
   *
   * Dos cosas cambian, y las dos apuntan al mismo problema medido: en
   * /properties a 320px la columna de acciones ocupaba 184px de los 240px
   * visibles, y en /cards a 390px medía 340px contra 310px de ancho visible --
   * mas ancha que la tabla entera.
   *
   *  1. La columna DEJA de estar anclada. Anclada se come ese ancho de forma
   *     permanente; desplazandose con la tabla, el usuario recupera la pantalla
   *     completa para leer los datos y llega a las acciones desplazando.
   *  2. Solo queda suelta la primera accion; las demas pasan a un menu. Los
   *     botones son lo que domina el ancho (144 de 160px) y no se pueden
   *     achicar sin bajar del minimo tactil de 48px de WCAG 2.5.5.
   *
   * Arriba de 700px no cambia nada: la columna sigue anclada y con todas sus
   * acciones a la vista, que es como ya funcionaba bien.
   */
  readonly compact = signal(false);

  private readonly breakpoints = inject(BreakpointObserver);
  private readonly injector = inject(Injector);

  constructor() {
    this.breakpoints
      .observe('(max-width: 699.98px)')
      .pipe(takeUntilDestroyed())
      .subscribe((state) => {
        this.compact.set(state.matches);

        // El anclado de columnas del CDK se calcula una sola vez: cambiar el
        // @Input `sticky` no basta, hay que pedirle que lo recalcule. Y tiene
        // que ser DESPUES de que la plantilla haya visto el valor nuevo, no
        // antes.
        //
        // Va con `afterNextRender` y un inyector explicito, no con
        // `queueMicrotask`. Un microtask corre por fuera del ciclo de vida del
        // componente: si este se destruye entre el evento y el microtask,
        // `updateStickyColumnStyles()` llega a un inyector ya destruido y
        // `afterNextRender` tira adentro del CDK. Medido en la suite unitaria:
        // tumbaba el navegador en el test 623 de 1098 con un DISCONNECTED, sin
        // reportar un solo test fallido. Angular cancela solo el callback
        // registrado asi cuando el componente muere antes del render.
        afterNextRender(() => this.table?.updateStickyColumnStyles(), {
          injector: this.injector,
        });
      });
  }

  /** Acciones visibles sueltas en la celda. */
  inlineActions(): { name: string; icon?: string; label?: string; color?: string }[] {
    if (!this.compact()) return this.actions;
    return this.actions.slice(0, Math.max(1, this.compactInlineActions));
  }

  /** Acciones agrupadas bajo el menu. Vacio fuera del modo compacto. */
  overflowActions(): { name: string; icon?: string; label?: string; color?: string }[] {
    if (!this.compact()) return [];
    return this.actions.slice(Math.max(1, this.compactInlineActions));
  }

  /** Template for a column, or null to fall back to plain text. */
  cellTemplate(field: string): TemplateRef<KCellContext> | null {
    if (!this.cellDefs) return null;
    const def = this.cellDefs.find((d) => d.field === field);
    return def ? def.template : null;
  }

  cellContext(row: T, field: string): KCellContext<T> {
    return {
      $implicit: (row as Record<string, unknown>)?.[field],
      row,
      field,
    };
  }

  rowClassFor(row: T): string {
    return this.rowClass ? this.rowClass(row) : '';
  }

  onRowClick(row: T): void {
    if (this.rowClickable) this.rowClick.emit(row);
  }

  footerValue(field: string): string | number {
    return this.footer?.[field] ?? '';
  }

  ngOnInit() {
    this.updateTable();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data'] || changes['columns']) {
      this.updateTable();
    }
  }

  updateTable() {
    this.displayedColumns = this.columns.map((col) => col.field);
    this.dataSource = new MatTableDataSource(this.data);
    if (this.paginator) this.dataSource.paginator = this.paginator;
    if (this.sort) this.dataSource.sort = this.sort;
  }

  onAction(action: string, row: T) {
    this.action.emit({ action, row });
  }
  exportToExcel(): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(
      this.dataSource.filteredData || []
    );
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Datos');
    XLSX.writeFile(wb, 'datos.xlsx');
  }

  exportToPDF(): void {
    const doc = new jsPDF();
    const columns = (this.columns || []).map((col) => ({
      header: col.label,
      dataKey: col.field,
    }));
    autoTable(doc, {
      columns,
      body: (this.dataSource.filteredData || []) as unknown as any[],
      styles: { font: 'helvetica', fontSize: 10 },
      headStyles: { fillColor: [67, 31, 199] },
      margin: { top: 20 },
    });
    doc.save('datos.pdf');
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
