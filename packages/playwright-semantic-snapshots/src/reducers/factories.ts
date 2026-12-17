import type { SnapshotReducer } from "../types/reducer";
import type { CompactNode } from "../utils/compact";
import { isTextNode } from "../utils/compact";
import type { FilterPredicate } from "../utils/filter";

/**
 * Creates a reducer which removes snapshots, including their children, for
 * which the predicate returns `true`
 *
 * @experimental
 *
 * @example
 * const removeImages = removeNodes(includeRole("img"));
 */
export function removeNodes(predicate: FilterPredicate): SnapshotReducer {
  return (snapshots) => snapshots.filter((snapshot) => !predicate(snapshot));
}

/**
 * Creates a reducer which replaces elements for which the predicate returns
 * `true` by their children
 *
 * @experimental
 *
 * @example
 * const unwrapGroups = unwrapNodes(includeRole("group"));
 */
export function unwrapNodes(predicate: FilterPredicate): SnapshotReducer {
  return (snapshots) =>
    snapshots.flatMap((snapshot) => {
      const node = snapshot as CompactNode;
      if (isTextNode(node) || !predicate(snapshot)) {
        return [snapshot];
      }

      return node.children;
    });
}
