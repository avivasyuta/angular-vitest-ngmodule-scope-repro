import {Component, Input} from '@angular/core';

@Component({
  selector: 'app-legacy-list',
  standalone: false,
  template: `
    <ul>
      <li *ngFor="let item of items" class="item">{{ item }}</li>
    </ul>
  `,
})
export class LegacyListComponent {
  @Input() items: string[] = [];
}
