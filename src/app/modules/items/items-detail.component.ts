import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { KBackTitle } from '@carloskarass/kairos-ui';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { sanitizeForm } from '../../utils/form.utils';
import { resolveListLoadError } from '../../shared/errors/list-load-error';
import { ListErrorComponent } from '../../shared/list/list-error.component';
import { Item, ItemsService } from '../../services/items.service';

@Component({
  selector: 'app-items-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    KBackTitle,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ListErrorComponent,
  ],
  template: `
    <k-back-title [text]="title()" backPath="/items"></k-back-title>
    @if (errorMessage()) {
      <app-list-error [message]="errorMessage()" />
    }
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form-container">
      <mat-form-field>
        <mat-label>Nombre</mat-label>
        <input matInput formControlName="name" required />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Estado</mat-label>
        <input matInput formControlName="status" />
      </mat-form-field>
      <mat-form-field class="full-width">
        <mat-label>Descripción</mat-label>
        <input matInput formControlName="description" />
      </mat-form-field>
      <div class="form-footer">
        <button mat-button type="button" (click)="cancel()">Cancelar</button>
        @if (!readOnly) {
          <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
            Guardar
          </button>
        }
      </div>
    </form>
  `,
  styles: [
    `
      .form-container {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-2) var(--space-6);
        max-width: 100%;
        padding: var(--space-4);
        background: var(--color-surface);
        border-radius: var(--radius-md);
      }
      .full-width { grid-column: 1 / -1; }
      .form-footer {
        grid-column: 1 / -1;
        display: flex;
        justify-content: flex-end;
        gap: var(--space-4);
        margin-top: var(--space-4);
      }
      @media (max-width: 768px) {
        .form-container { grid-template-columns: 1fr; }
        .form-footer { flex-direction: column; }
        .form-footer button { width: 100%; }
      }
    `,
  ],
})
export class ItemsDetailComponent implements OnInit {
  form!: FormGroup;
  title = signal('Ítem');
  errorMessage = signal('');
  readOnly = false;
  private id: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private svc: ItemsService,
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      status: ['Active'],
      description: [''],
    });
  }

  ngOnInit(): void {
    const path = this.route.snapshot.routeConfig?.path || '';
    this.id = this.route.snapshot.paramMap.get('id');
    this.readOnly = path.includes('view');
    if (this.readOnly) this.form.disable();

    if (path.includes(':id') && this.id) {
      this.title.set(this.readOnly ? 'Ver ítem' : 'Editar ítem');
      this.svc.getOne(this.id).subscribe({
        next: (item) => this.form.patchValue(item),
        error: (err: unknown) => {
          this.errorMessage.set(resolveListLoadError(err, 'el ítem'));
        },
      });
    } else {
      this.title.set('Nuevo ítem');
    }
  }

  onSubmit(): void {
    if (this.readOnly || this.form.invalid) return;
    const payload = sanitizeForm<Partial<Item>>(this.form);
    const request = this.id
      ? this.svc.update(this.id, payload)
      : this.svc.create(payload);
    request.subscribe({
      next: () => void this.router.navigate(['/items']),
      error: () => this.errorMessage.set('No se pudo guardar. Intenta de nuevo.'),
    });
  }

  cancel(): void {
    void this.router.navigate(['/items']);
  }
}
