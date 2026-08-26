import { Component } from '@angular/core';
import { KTitle } from '@carloskarass/kairos-ui';
import { MatTabsModule } from '@angular/material/tabs';
import { DemoColorTokensComponent } from './demo-color-tokens/demo-color-tokens.component';
import { DemoSpacingScaleComponent } from './demo-spacing-scale/demo-spacing-scale.component';
import { DemoTypographyComponent } from './demo-typography/demo-typography.component';
import { DemoElevationComponent } from './demo-elevation/demo-elevation.component';
import { DemoDataGridComponent } from './demo-data-grid/demo-data-grid.component';
import { DemoTitleVariantsComponent } from './demo-title-variants/demo-title-variants.component';
import { DemoQrCreatorComponent } from './demo-qr-creator/demo-qr-creator.component';
import { DemoListStatesComponent } from './demo-list-states/demo-list-states.component';
import { DemoButtonsComponent } from './demo-buttons/demo-buttons.component';
import { DemoFormComponent } from './demo-form/demo-form.component';
import { DemoFeedbackComponent } from './demo-feedback/demo-feedback.component';
import { DemoUpcomingComponent } from './demo-upcoming/demo-upcoming.component';

@Component({
  selector: 'app-demo-app',
  standalone: true,
  imports: [
    KTitle,
    MatTabsModule,
    DemoColorTokensComponent,
    DemoSpacingScaleComponent,
    DemoTypographyComponent,
    DemoElevationComponent,
    DemoDataGridComponent,
    DemoTitleVariantsComponent,
    DemoQrCreatorComponent,
    DemoListStatesComponent,
    DemoButtonsComponent,
    DemoFormComponent,
    DemoFeedbackComponent,
    DemoUpcomingComponent,
  ],
  template: `
    <div class="demo">
      <k-title text="Demo-App"></k-title>
      <p class="lede">
        Catálogo vivo del sistema Kairos. Lo marcado como disponible ya está en el template;
        lo marcado como próximo es el backlog de UI para productos Codyra.
      </p>

      <mat-tab-group animationDuration="0" class="demo-tabs">
        <mat-tab label="Fundamentos">
          <app-demo-color-tokens />
          <app-demo-spacing-scale />
          <app-demo-typography />
          <app-demo-elevation />
        </mat-tab>

        <mat-tab label="Disponibles">
          <app-demo-data-grid />
          <app-demo-title-variants />
          <app-demo-qr-creator />
          <app-demo-list-states />
          <app-demo-buttons />
          <app-demo-form />
          <app-demo-feedback />
        </mat-tab>

        <mat-tab label="Próximamente">
          <app-demo-upcoming />
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [
    `
      .demo { max-width: 1100px; }
      .lede {
        color: var(--color-text-secondary);
        margin: 0 0 var(--space-6);
        max-width: 62ch;
        line-height: var(--leading-normal);
      }
      .demo-tabs { margin-top: var(--space-4); }
    `,
  ],
})
export class DemoAppComponent {}
