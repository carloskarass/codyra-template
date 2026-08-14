import { Component, Input } from '@angular/core';

@Component({
  selector: 'k-title',
  standalone: true,
  templateUrl: './k-title.html',
  styleUrls: ['./k-title.css'],
})
export class KTitle {
  @Input() text = '';
}
