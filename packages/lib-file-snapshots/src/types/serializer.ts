import type { SnapshotInclude } from "./reference";

export interface SnapshotSerializer<TValue> {
  /**
   * The file extension associated with the serialized value
   */
  readonly fileExtension: string;

  /**
   * Serializes value
   *
   * @param value The value to be serialized
   * @return {string} The serialized value
   * @throws {Error} Will throw an error if value cannot be serialized.
   */
  serialize(value: TValue): string;

  /**
   * Replaces values of included snapshots in a serialized value with placeholders.
   * Serializers without support for includes ignore them.
   *
   * @param value The serialized value
   * @param includes The included snapshots
   * @return {string} The serialized value with placeholders
   */
  applyIncludes?(value: string, includes: Array<SnapshotInclude>): string;

  /**
   * Replaces placeholders of included snapshots in a serialized value with the values of the included snapshots.
   * Placeholders of other snapshots and values which cannot be parsed are returned unchanged.
   *
   * @param value The serialized value with placeholders
   * @param includes The included snapshots
   * @return {string} The serialized value without placeholders of the included snapshots
   */
  expandIncludes?(value: string, includes: Array<SnapshotInclude>): string;

  /**
   * Finds the file names of included snapshots in placeholders of a serialized value
   *
   * @param value The serialized value
   * @return {Array<string>} The file names of included snapshots
   */
  findIncludes?(value: string): Array<string>;
}
