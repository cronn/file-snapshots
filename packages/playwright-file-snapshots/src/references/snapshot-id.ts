import { test } from "@playwright/test";

import {
  type SnapshotId,
  type SnapshotIdContext,
  type SnapshotIdOptions,
  createSnapshotId,
} from "@cronn/lib-file-snapshots";

import { parseTestStepInfo } from "../matchers/utils";

/**
 * Creates the ID of a snapshot, which can be used to define and to reference the snapshot.
 *
 * Like the `name` option, the ID is stored depending on where it is created:
 * - outside of tests, e.g. as constant: in the directory of the test file using the ID
 * - inside of tests: in the directory of the running test, also inside of `test.step`s
 * - with option `global`: in the directory `__global__`, shared by all test files
 *
 * The ID consists of the matcher options `name` and `resolveFilePath`, so it is passed as matcher options to define
 * the snapshot, or spread into the matcher options together with further options.
 * Pass it to `includes` or `base` to reference the snapshot.
 * Segments of the name separated by `/` are stored as directories. `/` is the separator on every operating system,
 * `\` is not a separator and is removed like other characters not allowed in file names.
 *
 * @param name The name of the snapshot
 * @param options Options of the ID
 * @return {SnapshotId} The ID of the snapshot
 * @throws {Error} Will throw an error if the name is empty.
 *
 * @example
 * const HEADER = snapshotId("layout/header", { global: true });
 *
 * // defines the snapshot in `__global__/layout/header.json`
 * await expect(page.getByRole("banner")).toMatchSemanticSnapshotFile(HEADER);
 *
 * // defines the snapshot with further options
 * await expect(page.getByRole("banner")).toMatchSemanticSnapshotFile({ ...HEADER, timeout: 10_000 });
 *
 * // replaces the header with `{ "$include": "__global__/layout/header.json" }`
 * await expect(page).toMatchSemanticSnapshotFile({ includes: [HEADER] });
 *
 * @example
 * test("sorts table", async ({ page }) => {
 *   const INITIAL = snapshotId("initial");
 *
 *   await expect(table).toMatchMarkdownTableSnapshotFile(INITIAL);
 *   // stores the difference to `initial` as unified diff
 *   await expect(table).toMatchMarkdownTableSnapshotFile({ name: "sorted", base: INITIAL });
 * });
 */
export function snapshotId(
  name: string,
  options: SnapshotIdOptions = {},
): SnapshotId {
  return createSnapshotId(name, options, findRunningTest());
}

function findRunningTest(): SnapshotIdContext | undefined {
  try {
    return parseTestStepInfo(test.info());
  } catch {
    return undefined;
  }
}
