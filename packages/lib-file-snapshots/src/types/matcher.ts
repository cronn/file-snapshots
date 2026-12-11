import type { SnapshotSerializer } from "./serializer";

export interface ValidationFileMatcherConfig<TValue> {
  /**
   * Directory in which golden masters are stored
   */
  validationDir: string;

  /**
   * Directory in which file snapshots from test runs are stored
   */
  outputDir: string;

  /**
   * The full path to the snapshot file
   *
   * @example "src/tests/feature/test/when_x_then_y"
   */
  filePath: string;

  /**
   * The serializer to use for the snapshot
   */
  serializer: SnapshotSerializer<TValue>;

  /**
   * Whether to update golden masters with the actual result.
   *
   * @default "missing"
   */
  updateSnapshots?: UpdateSnapshotsType;

  /**
   * File paths of snapshots whose serialized value is replaced by a placeholder, wherever it occurs in the snapshot.
   * Requires a serializer supporting includes.
   *
   * @example ["__global__/layout/header"]
   */
  includes?: Array<string>;

  /**
   * File path of a snapshot to store the snapshot as delta of.
   * The snapshot is stored as unified diff against the base snapshot.
   *
   * @example "src/tests/feature/test/initial"
   */
  base?: string;
}

export type UpdateSnapshotsType = "all" | "missing" | "none";

export interface ValidationFileMatcherResult {
  actual: string;
  expected: string;

  /**
   * Actual and expected value with snapshot references expanded, for displaying differences
   *
   * Placeholders of included snapshots are replaced with their values, delta snapshots are applied to their base.
   * Equals `actual` and `expected` if the snapshot has no references.
   */
  expanded: ExpandedMatcherValues;

  outputFilePath: string;
  validationFilePath: string;
  message: () => string;
  writeFileSnapshots: () => void;
}

export interface ExpandedMatcherValues {
  actual: string;
  expected: string;
}

export type FilePathResolver = (params: FilePathResolverParams) => string;

export interface FilePathResolverParams {
  testPath: string;
  titlePath: Array<string>;
  name?: string;
}
