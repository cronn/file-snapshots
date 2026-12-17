import type { NodeSnapshot } from "../types/snapshot";
import type { CompactNode } from "../utils/compact";
import { isElementOfRole, isUnnamed } from "../utils/compact";

import { unwrapNodes } from "./factories";

/**
 * Replaces unnamed rowgroups (`<thead>`, `<tbody>`, `<tfoot>`) by their rows
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [unwrapRowgroups],
 * });
 */
export const unwrapRowgroups = unwrapNodes(isUnnamedRowgroup);

function isUnnamedRowgroup(snapshot: NodeSnapshot): boolean {
  const node = snapshot as CompactNode;
  return isElementOfRole(node, "rowgroup") && isUnnamed(node);
}
