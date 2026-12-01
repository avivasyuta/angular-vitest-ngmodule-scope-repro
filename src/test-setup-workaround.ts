import {ɵflushModuleScopingQueueAsMuchAsPossible as flushModuleScopingQueue} from '@angular/core';
import {afterEach, beforeAll} from 'vitest';

/*
 * Apply the pending NgModule scopes before TestBed.resetTestingModule() drops them: once per spec file, after its
 * imports are evaluated, and after every test for modules loaded while it ran. A plain `beforeEach` is not enough:
 * with `teardown: {destroyAfterEach: false}` TestBed resets in its own `beforeEach`, which runs before user hooks.
 */
beforeAll(() => flushModuleScopingQueue());
afterEach(() => flushModuleScopingQueue());
