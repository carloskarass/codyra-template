import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

@Component({
  selector: 'k-back-title',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './k-back-title.html',
  styleUrls: ['./k-back-title.css'],
})
export class KBackTitle {
  @Input() text = '';
  @Input() backPath = '';

  constructor(private router: Router) {}

  goBack() {
    if (this.backPath) {
      this.router.navigate([this.backPath]);
    } else {
      window.history.back();
    }
  }
}
