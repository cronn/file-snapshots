import type { NodeSnapshot } from "../types/snapshot";
import type { CompactNode } from "../utils/compact";
import { isElementOfRole, isTextNode, isUnnamed } from "../utils/compact";

import { unwrapNodes } from "./factories";

/**
 * Replaces unnamed paragraphs containing only text by their text
 *
 * The text of a paragraph is never merged with adjacent text, as long as
 * {@link mergeInlineFormatting} is applied before this reducer.
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [mergeInlineFormatting, unwrapTextParagraphs],
 * });
 */
export const unwrapTextParagraphs = unwrapNodes(isTextParagraph);

function isTextParagraph(snapshot: NodeSnapshot): boolean {
  const node = snapshot as CompactNode;
  if (!isElementOfRole(node, "paragraph") || !isUnnamed(node)) {
    return false;
  }

  const [singleChild] = node.children as Array<CompactNode>;
  return (
    node.children.length === 1 &&
    singleChild !== undefined &&
    isTextNode(singleChild)
  );
}
