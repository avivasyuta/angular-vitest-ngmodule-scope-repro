import {TestBed} from '@angular/core/testing';

import {PanelRegistryService} from './panel-registry.service';

// Importing the service imports PanelComponent and therefore LegacyModule, which is
// enqueued for delayed scoping. Nothing compiles a component in this file, so the
// queue is still pending when TestBed.resetTestingModule() drops it after the test.
describe('PanelRegistryService', () => {
  it('recognises non-panels', () => {
    expect(TestBed.inject(PanelRegistryService).isPanel({})).toBe(false);
  });
});
