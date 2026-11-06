import {Injectable} from '@angular/core';
import {TestBed} from '@angular/core/testing';

@Injectable({providedIn: 'root'})
class UnrelatedService {
  value = 42;
}

// Any TestBed usage before LegacyModule is imported: TestBed performs its one-time
// flush of the pending NgModule scopes here, while the queue is still empty.
describe('UnrelatedService', () => {
  it('is injectable', () => {
    expect(TestBed.inject(UnrelatedService).value).toBe(42);
  });
});
