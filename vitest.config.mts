import {defineConfig} from 'vitest/config';
import {BaseSequencer, type TestSpecification} from 'vitest/node';

/*
 * Vitest orders spec files by size and by the results of previous runs, so the order differs between runs
 * and machines. The bug needs the order 1 -> 2 -> 3 within one worker; pin both to make the reproduction deterministic.
 */
class FileNameSequencer extends BaseSequencer {
  override async sort(files: TestSpecification[]) {
    return [...files].sort((a, b) => a.moduleId.localeCompare(b.moduleId));
  }
}

export default defineConfig({
  test: {
    sequence: {sequencer: FileNameSequencer},
    fileParallelism: false,
  },
});
