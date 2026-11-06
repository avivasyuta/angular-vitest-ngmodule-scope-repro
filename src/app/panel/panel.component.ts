import {Component, input} from '@angular/core';

import {LegacyModule} from '../legacy/legacy.module';

@Component({
  selector: 'app-panel',
  imports: [LegacyModule],
  template: `<app-legacy-list [items]="items()" />`,
})
export class PanelComponent {
  items = input<string[]>([]);
}
