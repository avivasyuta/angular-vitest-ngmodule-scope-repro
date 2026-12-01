# NgModule scope is lost between spec files in non-isolated Vitest runs (JIT)

Minimal reproduction for an Angular `TestBed` + JIT issue: a component declared in an `NgModule` ends up
without its module scope (`Can't bind to 'ngForOf' since it isn't a known property of 'li'`, NG0303) when
spec files share one Vitest worker, which is the default of `@angular/build:unit-test` (`isolate: false`).

Which spec files share a worker and in which order they run depends on the worker count and on the
timings of previous runs, so in a real project this shows up as a flaky test that never fails in isolation.

## Versions

- `@angular/core` 22.2.4, `@angular/build` 22.2.6, `vitest` 5.1.0, `jsdom` 30 (default `ng new`)
- Node 26.10.0
- The same failure was observed on Angular 21.2.10 / Vitest 4.0.18 in browser mode (Playwright).

## Steps

```bash
npm ci
npm test                 # fails: 3-panel.component.spec.ts, NG0303 + 0 elements rendered
npm run test:workaround  # passes: flushes the pending NgModule scopes in global beforeAll/afterEach hooks
npm run test:isolated    # passes: `ng test --isolate`, every spec file gets a fresh worker
```

Actual output of `npm test`:

```
stderr | src/app/3-panel.component.spec.ts > PanelComponent > renders one element per item
NG0303: Can't bind to 'ngForOf' since it isn't a known property of 'li' (used in the 'LegacyListComponent2' component template).

FAIL  src/app/3-panel.component.spec.ts > PanelComponent > renders one element per item
AssertionError: expected +0 to be 2
```

## Layout

| File | Role |
| --- | --- |
| `src/app/legacy/legacy.module.ts` | `NgModule` importing `CommonModule`, declaring `LegacyListComponent` |
| `src/app/legacy/legacy-list.component.ts` | non-standalone component using `*ngFor` |
| `src/app/panel/panel.component.ts` | standalone component importing `LegacyModule` |
| `src/app/panel-registry.service.ts` | service referencing `PanelComponent` (so importing it imports the module) |
| `src/app/1-unrelated.service.spec.ts` | any earlier test: spends TestBed's one-time scope flush |
| `src/app/2-panel-registry.service.spec.ts` | imports the module, compiles no component |
| `src/app/3-panel.component.spec.ts` | renders the component, fails |
| `src/test-setup-workaround.ts` | the workaround, enabled by the `workaround` configuration |
| `vitest.config.mts` | pins file order (by file name) and `fileParallelism: false` |

Tests are JIT-compiled (`aot: false` via the `jit` build configuration), the mode in which `TestBed`
override APIs work. With AOT the scopes are computed by the compiler and the problem does not exist.

## Mechanism

1. In JIT, `@NgModule` does not apply the module scope to its declarations right away. `compileNgModule`
   calls `enqueueModuleForDelayedScoping`, and the queue is flushed by `flushModuleScopingQueueAsMuchAsPossible`
   either at the end of a top-level component compilation or in `TestBed.checkGlobalCompilationFinished()`.
   The latter runs at most once per `TestBed` instance (`globalCompilationChecked`), and only while no test module
   is instantiated; it is spent by the first `configureTestingModule()` or `resetTestingModule()` call, i.e. during
   the first test of the realm.
2. `TestBed.resetTestingModule()` runs after every test and calls `resetCompiledComponents()`, which does
   `moduleQueue.length = 0`: modules still waiting for their scope are dropped silently.
3. With `isolate: false` Vitest imports spec files one after another in the same worker. File 1 runs a test,
   which spends the one-time check while the queue is empty. File 2 imports `LegacyModule` (enqueued) and
   compiles nothing, so the `afterEach` reset drops the module from the queue. File 3 compiles
   `LegacyListComponent` whose scope was never set: `CommonModule` directives are unknown.
   Files 2 and 3 alone fail as well: the first reset then happens with an instantiated test module, so the
   one-time check is skipped and marked as done. File 1 only makes the setup independent of how file 2 uses
   `TestBed`.

The design assumes that every `@NgModule` in the realm has been imported before the first test runs, which
held for a single Karma bundle but not for Vitest's sequential, non-isolated file execution that
`@angular/build:unit-test` picks by default.

## Workaround

```ts
import {ɵflushModuleScopingQueueAsMuchAsPossible as flushModuleScopingQueue} from '@angular/core';
import {afterEach, beforeAll} from 'vitest';

beforeAll(() => flushModuleScopingQueue());
afterEach(() => flushModuleScopingQueue());
```

`beforeAll` covers the modules imported by the spec file, `afterEach` the modules loaded while a test ran. A plain
`beforeEach` is not enough: with `teardown: {destroyAfterEach: false}` (for example the default of
`@ngneat/spectator`) `TestBed` resets in its own `beforeEach`, which is registered before any user hook.
The function is a private API, so the workaround can break with any Angular update.

## Possible fixes in Angular

- Flush the queue in `TestBed.resetTestingModule()` before `resetCompiledComponents()` drops it.
- Call `flushModuleScopingQueueAsMuchAsPossible()` in every `configureTestingModule()` instead of once per realm. The queue is almost always empty, so this is cheap.
- Do the flush in the `beforeEach` registered by `@angular/build`'s TestBed init file.
