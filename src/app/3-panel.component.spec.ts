import {TestBed} from '@angular/core/testing';

import {PanelComponent} from './panel/panel.component';

describe('PanelComponent', () => {
  it('renders one element per item', () => {
    const fixture = TestBed.createComponent(PanelComponent);

    fixture.componentRef.setInput('items', ['a', 'b']);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.item').length).toBe(2);
  });
});
