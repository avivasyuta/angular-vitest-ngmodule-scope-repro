import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {LegacyListComponent} from './legacy-list.component';

@NgModule({
  imports: [CommonModule],
  declarations: [LegacyListComponent],
  exports: [LegacyListComponent],
})
export class LegacyModule {}
