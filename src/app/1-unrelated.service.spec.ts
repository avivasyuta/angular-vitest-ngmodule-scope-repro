import {Injectable} from '@angular/core';
import {TestBed} from '@angular/core/testing';

@Injectable({providedIn: 'root'})
class UnrelatedService {
  value = 42;
}

// Any earlier test: TestBed's one-time flush of the pending NgModule scopes
// (checkGlobalCompilationFinished) is spent here, while the queue is still empty,
// and never runs again in this realm.
describe('UnrelatedService', () => {
  it('is injectable', () => {
    expect(TestBed.inject(UnrelatedService).value).toBe(42);
  });
});
