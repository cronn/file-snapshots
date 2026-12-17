import type { NodeSnapshot } from "../types/snapshot";
import type { CompactNode } from "../utils/compact";
import { isElementOfRole, isUnnamed } from "../utils/compact";

import { removeNodes } from "./factories";

/**
 * Removes status regions without name and content, e.g. an empty
 * `<div role="status">` rendered in advance to announce later updates
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [removeEmptyStatusRegions],
 * });
 */
export const removeEmptyStatusRegions = removeNodes(isEmptyStatusRegion);

function isEmptyStatusRegion(snapshot: NodeSnapshot): boolean {
  const node = snapshot as CompactNode;
  return (
    isElementOfRole(node, "status") &&
    isUnnamed(node) &&
    node.children.length === 0
  );
}
