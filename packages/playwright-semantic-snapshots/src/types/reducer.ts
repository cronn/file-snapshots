import type { GenericElementSnapshot, NodeSnapshot } from "./snapshot";

/**
 * Reduces the children of an element, or the top-level snapshots when
 * `parent` is `undefined`.
 *
 * Reducers are applied bottom-up: the children of the passed snapshots have
 * already been reduced. A reducer may remove, replace, unwrap or merge
 * snapshots by returning a different array.
 */
export type SnapshotReducer = (
  snapshots: Array<NodeSnapshot>,
  parent: GenericElementSnapshot | undefined,
) => Array<NodeSnapshot>;
