import path from "node:path";

import { resolveNameAsFile } from "../matcher/file-path-resolver";
import type {
  FilePathResolver,
  FilePathResolverParams,
} from "../types/matcher";
import type { SnapshotId, SnapshotReference } from "../types/reference";
import { normalizeFileName } from "../utils/file";

/**
 * Directory for global snapshots, relative to the validation and output directories
 */
export const GLOBAL_SNAPSHOT_DIR = "__global__";

export interface SnapshotIdOptions {
  /**
   * Stores the snapshot in a directory shared by all test files, independent of where the ID is created
   *
   * @default false
   */
  global?: boolean;
}

/**
 * The test running while a snapshot ID is created, without titles of steps
 */
export type SnapshotIdContext = Omit<FilePathResolverParams, "name">;

/**
 * Creates the ID of a snapshot, which is stored depending on where the ID is created:
 *
 * - with option `global`: in the global directory
 * - outside of tests: in the directory of the test file using the ID
 * - inside of tests: in the directory of the running test
 *
 * Test frameworks use it to implement their own `snapshotId`.
 * Segments of the name separated by `/` are stored as directories. `/` is the separator on every operating system,
 * `\` is not a separator and is removed like other characters not allowed in file names.
 *
 * @param name The name of the snapshot
 * @param options Options of the ID
 * @param context The running test, or `undefined` outside of tests
 * @return {SnapshotId} The ID of the snapshot
 * @throws {Error} Will throw an error if the name is empty.
 *
 * @example
 * // returns { name: "layout/header", resolveFilePath } resolving "__global__/layout/header"
 * createSnapshotId("layout/header", { global: true }, undefined);
 */
export function createSnapshotId(
  name: string,
  options: SnapshotIdOptions,
  context: SnapshotIdContext | undefined,
): SnapshotId {
  const nameSegments = parseNameSegments(name);
  const resolveDir = createDirResolver(options, context);

  return {
    name,
    resolveFilePath: (params) => path.join(resolveDir(params), ...nameSegments),
  };
}

function parseNameSegments(name: string): Array<string> {
  const segments = name
    .split("/")
    .map(normalizeFileName)
    .filter((segment) => segment.length > 0);

  if (segments.length === 0) {
    throw new Error(`Invalid snapshot name '${name}'.`);
  }

  return segments;
}

function createDirResolver(
  options: SnapshotIdOptions,
  context: SnapshotIdContext | undefined,
): (params: FilePathResolverParams) => string {
  if (options.global === true) {
    return () => GLOBAL_SNAPSHOT_DIR;
  }

  if (context === undefined) {
    return (params) => params.testPath;
  }

  const testDir = resolveNameAsFile(context);
  return () => testDir;
}

/**
 * Resolves the file path of a referenced snapshot
 *
 * @param reference The referenced snapshot
 * @param params The test context of the referencing snapshot
 * @param resolveFilePath The file path resolver of the referencing snapshot, used for names
 * @return {string} The file path of the referenced snapshot
 */
export function resolveSnapshotReference(
  reference: SnapshotReference,
  params: Omit<FilePathResolverParams, "name">,
  resolveFilePath: FilePathResolver,
): string {
  if (typeof reference === "string") {
    return resolveFilePath({ ...params, name: reference });
  }

  return reference.resolveFilePath({ ...params, name: reference.name });
}
