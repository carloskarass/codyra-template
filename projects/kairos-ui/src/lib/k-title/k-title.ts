import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

export type KTitleSize = 'sm' | 'md' | 'lg';
export type KTitleDensity = 'default' | 'compact';

@Component({
  selector: 'k-title',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './k-title.html',
  styleUrls: ['./k-title.css'],
})
export class KTitle {
  @Input() text = '';
  // Semantic heading level. Defaults to 1 so every existing consumer (list
  // headers, page titles) keeps emitting <h1> untouched — KairAccess's smoke
  // suite locates screens via getByRole('heading', { name }).
  @Input() level: 1 | 2 | 3 = 1;
  // Visual size, independent of `level`: a page can need an <h2> that still
  // reads as the main title (nested layouts) or an <h1> sized down. 'lg'
  // matches the original (only) size k-title ever had.
  @Input() size: KTitleSize = 'lg';
  @Input() density: KTitleDensity = 'default';

  get modifierClasses(): Record<string, boolean> {
    return {
      'k-title--size-sm': this.size === 'sm',
      'k-title--size-md': this.size === 'md',
      'k-title--density-compact': this.density === 'compact',
    };
  }
}
