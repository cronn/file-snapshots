import type { TextSnapshot } from "../types/elements/text";
import type { ElementRole } from "../types/role";
import type { GenericElementSnapshot, NodeSnapshot } from "../types/snapshot";
import type { CompactNode } from "../utils/compact";
import {
  attributesOf,
  hasNoAttributes,
  isElementOfRole,
  isTextNode,
  isUnnamed,
} from "../utils/compact";

interface MergeableNode {
  node: CompactNode;
  /** Whether the node is text unwrapped from inline formatting */
  isInline: boolean;
}

/** Inline formatting which does not change what a user reads */
const INLINE_ROLES: Array<ElementRole> = [
  "code",
  "emphasis",
  "mark",
  "strong",
  "subscript",
  "superscript",
];

/**
 * Replaces unnamed inline formatting (`strong`, `emphasis`, `code`, `mark`,
 * `subscript`, `superscript`) by its content, and merges its text with
 * adjacent text
 *
 * Must be applied before reducers unwrapping blocks like
 * {@link unwrapTextParagraphs}, so that the text of separate blocks is never
 * merged.
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [mergeInlineFormatting],
 * });
 */
export function mergeInlineFormatting(
  snapshots: Array<NodeSnapshot>,
): Array<NodeSnapshot> {
  const mergedNodes: Array<MergeableNode> = [];

  for (const current of (snapshots as Array<CompactNode>).flatMap(unwrap)) {
    const previous = mergedNodes.at(-1);

    if (
      previous !== undefined &&
      isTextNode(previous.node) &&
      isTextNode(current.node) &&
      (previous.isInline || current.isInline)
    ) {
      mergedNodes[mergedNodes.length - 1] = {
        node: mergeTexts(previous.node, current.node),
        isInline: true,
      };
    } else {
      mergedNodes.push(current);
    }
  }

  return mergedNodes.map(({ node }) => node as NodeSnapshot);
}

function unwrap(node: CompactNode): Array<MergeableNode> {
  if (!isInlineFormatting(node)) {
    return [{ node, isInline: false }];
  }

  return (node.children as Array<CompactNode>).map((child) => ({
    node: child,
    isInline: isTextNode(child),
  }));
}

function isInlineFormatting(node: CompactNode): node is GenericElementSnapshot {
  return (
    isElementOfRole(node, INLINE_ROLES) &&
    isUnnamed(node) &&
    hasNoAttributes(attributesOf(node))
  );
}

function mergeTexts(first: TextSnapshot, second: TextSnapshot): TextSnapshot {
  return { role: "text", name: `${first.name} ${second.name}` };
}
