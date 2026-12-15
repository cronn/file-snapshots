import type { MatcherReturnType } from "@playwright/test";

import type {
  FilePathResolver,
  JsonNormalizer,
  SnapshotReference,
  TextNormalizer,
} from "@cronn/lib-file-snapshots";

export interface PlaywrightValidationFileMatcherConfig {
  /**
   * Directory in which golden masters are stored
   *
   * @default "data/test/validation"
   */
  validationDir?: string;

  /**
   * Directory in which file snapshots from test runs are stored
   *
   * @default "data/test/output"
   */
  outputDir?: string;

  /**
   * Indentation size in spaces used for serializing snapshots
   *
   * @default 2
   */
  indentSize?: number;

  /**
   * Custom resolver for the file path used to store snapshots
   *
   * Should be unique for each test to avoid collisions
   *
   * @default resolveNameAsFile
   */
  resolveFilePath?: FilePathResolver;

  /**
   * Delay in ms before repeatable snapshots are created in update mode
   *
   * @default 250
   */
  updateDelay?: number;

  /**
   * Snapshots to replace with placeholders wherever they occur, used by default for all matchers
   *
   * Only supported by JSON snapshots. Replaced by the `includes` option of matchers.
   *
   * @example
   * const HEADER = snapshotId("layout/header", { global: true });
   *
   * defineFileSnapshotMatchers({ includes: [HEADER] });
   */
  includes?: Array<SnapshotReference>;
}

export type SnapshotValue<TValue> =
  | StaticSnapshotValue<TValue>
  | RepeatableSnapshotValue<TValue>;

export type StaticSnapshotValue<TValue> = TValue | Promise<TValue>;

export type RepeatableSnapshotValue<TValue> = () => StaticSnapshotValue<TValue>;

export interface PlaywrightValidationFileMatchers {
  toMatchJsonFile: (
    actual: SnapshotValue<unknown>,
    options?: PlaywrightMatchJsonFileOptions,
  ) => Promise<MatcherReturnType>;
  toMatchTextFile: (
    actual: SnapshotValue<string>,
    options?: PlaywrightMatchTextFileOptions,
  ) => Promise<MatcherReturnType>;
}

export interface PlaywrightMatchValidationFileOptions {
  /**
   * Unique name of the file snapshot
   *
   * Used to distinguish multiple file snapshots within the same `test` or `test.step`.
   */
  name?: string;

  /**
   * Retries the snapshot until it passes or the timeout value is reached.
   *
   * Defaults to Playwright's expect timeout.
   */
  timeout?: number;

  /**
   * Custom resolver for the file path used to store snapshots
   *
   * Should be unique for each test to avoid collisions
   *
   * @default resolveNameAsFile
   */
  resolveFilePath?: FilePathResolver;

  /**
   * Delay in ms before repeatable snapshots are created in update mode
   *
   * @default 250
   */
  updateDelay?: number;

  /**
   * Snapshots to replace with placeholders wherever they occur
   *
   * A part of the snapshot equal to the validation file of an included snapshot is replaced by
   * `{ "$include": "<file name>" }`. Only supported by JSON snapshots. Strings are resolved like `name`.
   *
   * @default the `includes` option of the matcher config
   *
   * @example
   * const HEADER = snapshotId("layout/header", { global: true });
   *
   * await expect(snapshot).toMatchJsonFile({ includes: [HEADER] });
   */
  includes?: Array<SnapshotReference>;

  /**
   * Snapshot to store the snapshot as delta of
   *
   * The snapshot is stored as unified diff against the validation file of the base snapshot, in a file with
   * additional extension `.diff`. Strings are resolved like `name`.
   *
   * @example
   * const INITIAL = snapshotId("initial");
   *
   * await expect(initialValue).toMatchJsonFile(INITIAL);
   * await expect(changedValue).toMatchJsonFile({ name: "changed", base: INITIAL });
   */
  base?: SnapshotReference;
}

export interface PlaywrightMatchTextFileOptions extends PlaywrightMatchValidationFileOptions {
  /**
   * Custom normalizers to apply before serialization
   */
  normalizers?: Array<TextNormalizer>;

  /**
   * File extension used for storing the snapshot file
   *
   * @default "txt"
   */
  fileExtension?: string;
}

export interface PlaywrightMatchJsonFileOptions extends PlaywrightMatchValidationFileOptions {
  /**
   * Serializes `undefined` properties in objects. By default, they are omitted.
   *
   * @default false
   */
  includeUndefinedObjectProperties?: boolean;

  /**
   * Custom normalizers to apply before serialization
   */
  normalizers?: Array<JsonNormalizer>;
}
