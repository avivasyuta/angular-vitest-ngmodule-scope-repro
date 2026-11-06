import {ɵflushModuleScopingQueueAsMuchAsPossible as flushModuleScopingQueue} from '@angular/core';
import {beforeEach} from 'vitest';

// Apply the pending NgModule scopes before each test, i.e. before TestBed.resetTestingModule() drops them.
beforeEach(() => flushModuleScopingQueue());
