import type { TextSnapshot } from "../types/elements/text";
import type { ElementRole } from "../types/role";
import type { GenericElementSnapshot, NodeSnapshot } from "../types/snapshot";

import { getTextContent } from "./text";

/**
 * Role-independent view on node snapshots, used by compact transformers and
 * reducers which inspect the attributes of arbitrary roles
 */
export type CompactNode = TextSnapshot | GenericElementSnapshot;

export function isTextNode(node: CompactNode): node is TextSnapshot {
  return node.role === "text";
}

export function isElementOfRole(
  node: CompactNode,
  role: ElementRole | Array<ElementRole>,
): node is GenericElementSnapshot {
  if (isTextNode(node)) {
    return false;
  }

  return typeof role === "string"
    ? node.role === role
    : role.includes(node.role);
}

export function attributesOf(
  element: GenericElementSnapshot,
): Record<string, unknown> {
  return element.attributes as Record<string, unknown>;
}

export function hasNoAttributes(attributes: Record<string, unknown>): boolean {
  return Object.values(attributes).every((value) => value === undefined);
}

export function isUnnamed(element: GenericElementSnapshot): boolean {
  return element.name === undefined || element.name === "";
}

export function textContentOf(nodes: Array<CompactNode>): string {
  return getTextContent(nodes as Array<NodeSnapshot>);
}
