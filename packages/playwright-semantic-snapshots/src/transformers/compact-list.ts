import type { GenericElementSnapshot, SnapshotByRole } from "../types/snapshot";
import type { SnapshotTransformerContext } from "../types/transformer";
import { isElementOfRole } from "../utils/compact";

import { isPlainElement, transformContent } from "./compact-shape-utils";

/**
 * Serializes a list as an array of its items
 *
 * Falls back to the default transformation when the list is empty, named or
 * contains other children than list items, so that deviations remain visible.
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   transformers: { list: compactList },
 * });
 * // { "list": ["Apple", "Pear"] }
 */
export function compactList(
  snapshot: SnapshotByRole<"list">,
  context: SnapshotTransformerContext,
): unknown {
  const list = snapshot as GenericElementSnapshot;
  const items = resolveListItems(list);
  if (items === undefined) {
    return context.transform(snapshot);
  }

  return {
    list: items.map((item) =>
      transformContent(item.children, "listitem", context),
    ),
  };
}

function resolveListItems(
  list: GenericElementSnapshot,
): Array<GenericElementSnapshot> | undefined {
  if (!isPlainElement(list) || list.children.length === 0) {
    return undefined;
  }

  const items = list.children.filter(
    (child): child is GenericElementSnapshot & typeof child =>
      isElementOfRole(child, "listitem") && isPlainElement(child),
  );

  return items.length === list.children.length ? items : undefined;
}
