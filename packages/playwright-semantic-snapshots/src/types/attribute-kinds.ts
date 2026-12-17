import type { NodeSnapshot } from "./snapshot";

/**
 * Names of all attributes of all node snapshots
 */
export type AttributeName = NodeSnapshot extends infer TSnapshot
  ? TSnapshot extends { attributes: infer TAttributes }
    ? keyof TAttributes & string
    : never
  : never;

/**
 * - `state`: changes through interaction or limits it, e.g. `checked` or `disabled`
 * - `content`: text which is read by a user, e.g. `description`
 * - `structure`: layout of an element, e.g. `colSpan`
 * - `extended`: semantics which are not directly perceived by a user, e.g. `level` or `url`
 */
export type AttributeKind = "state" | "content" | "structure" | "extended";

/**
 * Kind of every attribute of node snapshots
 *
 * @example
 * ATTRIBUTE_KINDS.level; // "extended"
 */
export const ATTRIBUTE_KINDS = {
  checked: "state",
  current: "state",
  disabled: "state",
  expanded: "state",
  invalid: "state",
  pressed: "state",
  readonly: "state",
  required: "state",
  selected: "state",
  sort: "state",
  value: "state",
  description: "content",
  placeholder: "content",
  colSpan: "structure",
  rowSpan: "structure",
  hasPopup: "extended",
  level: "extended",
  modal: "extended",
  multiselectable: "extended",
  url: "extended",
} as const satisfies Record<AttributeName, AttributeKind>;
