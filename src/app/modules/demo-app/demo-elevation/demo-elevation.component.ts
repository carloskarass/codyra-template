import { Component } from '@angular/core';

@Component({
  selector: 'app-demo-elevation',
  standalone: true,
  template: `
    <section class="section">
      <h2>Radio y elevación</h2>
      <div class="elevations">
        <div class="elev" style="border-radius: var(--radius-sm); box-shadow: var(--shadow-sm)">sm</div>
        <div class="elev" style="border-radius: var(--radius-md); box-shadow: var(--shadow-md)">md</div>
        <div class="elev" style="border-radius: var(--radius-lg); box-shadow: var(--shadow-lg)">lg</div>
        <div class="elev" style="border-radius: var(--radius-xl); box-shadow: var(--shadow-xl)">xl</div>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: contents; }
      .section { padding: var(--space-6) 0; }
      .section h2 { margin: 0 0 var(--space-4); font-size: var(--text-lg); color: var(--color-primary-text); }
      .elevations { display: flex; gap: var(--space-4); flex-wrap: wrap; }
      .elev { width: 96px; height: 72px; display: grid; place-items: center; background: var(--color-surface); }
    `,
  ],
})
export class DemoElevationComponent {}
