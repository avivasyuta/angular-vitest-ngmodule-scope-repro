import {Injectable} from '@angular/core';

import {PanelComponent} from './panel/panel.component';

@Injectable({providedIn: 'root'})
export class PanelRegistryService {
  isPanel(instance: unknown) {
    return instance instanceof PanelComponent;
  }
}
