import type { FilePathResolver } from "./matcher";

/**
 * Identifies a snapshot by the options used for defining it
 *
 * Pass it as matcher options to define the snapshot, or as reference to `includes` or `base`.
 */
export interface SnapshotId {
  name: string;
  resolveFilePath: FilePathResolver;
}

/**
 * Reference to a snapshot, either as `SnapshotId` or as name resolved like the `name` option
 */
export type SnapshotReference = string | SnapshotId;

export interface SnapshotInclude {
  /**
   * File name of the included snapshot relative to the validation directory, used in placeholders
   */
  id: string;

  /**
   * Serialized value of the included snapshot
   */
  value: string;
}
