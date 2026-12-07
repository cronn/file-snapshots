import type { TextSnapshot } from "../types/elements/text";
import type { ElementRole } from "../types/role";
import type { GenericElementSnapshot, NodeSnapshot } from "../types/snapshot";

import type { CompactNode } from "./compact-utils";
import {
  attributesOf,
  hasNoAttributes,
  isElementOfRole,
  isTextNode,
  isUnnamed,
  textContentOf,
} from "./compact-utils";

/**
 * - `inline`: text unwrapped from inline formatting, merged with adjacent text
 * - `flow`: text of the parent block, merged with adjacent inline text
 * - `block`: elements and text unwrapped from a block, never merged
 */
type ReducedNodeKind = "inline" | "flow" | "block";

interface ReducedNode {
  node: CompactNode;
  kind: ReducedNodeKind;
}

/** Roles which can be named by a `<label>` */
const LABELABLE_ROLES: Array<ElementRole> = [
  "checkbox",
  "combobox",
  "listbox",
  "progressbar",
  "radio",
  "searchbox",
  "slider",
  "spinbutton",
  "textbox",
];

/** Inline formatting which does not change what a user reads */
const INLINE_ROLES: Array<ElementRole> = [
  "code",
  "emphasis",
  "mark",
  "strong",
  "subscript",
  "superscript",
];

/** Roles which can be named by a `<legend>` */
const LEGEND_PARENT_ROLES: Array<ElementRole> = ["group", "radiogroup"];

/** Roles of the options of a `<select>` */
const OPTION_ROLES: Array<ElementRole> = ["option", "group"];

/** Attributes which are not visible to a user */
const EXTENDED_ATTRIBUTES = new Set([
  "level",
  "modal",
  "multiselectable",
  "url",
]);

/**
 * Removes details from raw snapshots which are redundant or not visible to a user.
 *
 * Every reduction is guarded, so that deviations which could be errors in the
 * markup remain visible, e.g. a label is only removed when its text is part of
 * the name of a control.
 */
export function reduceSnapshots(
  snapshots: Array<NodeSnapshot>,
): Array<NodeSnapshot> {
  return reduceChildren(snapshots, undefined) as Array<NodeSnapshot>;
}

function reduceChildren(
  children: Array<CompactNode>,
  parent: GenericElementSnapshot | undefined,
): Array<CompactNode> {
  const reducedChildren = mergeInlineTexts(children.flatMap(reduceNode));
  const relevantChildren = removeRedundantLabels(reducedChildren, parent);
  return removeDuplicatedDescriptions(relevantChildren);
}

function reduceNode(node: CompactNode): Array<ReducedNode> {
  if (isTextNode(node)) {
    return [{ node, kind: "flow" }];
  }

  const element: GenericElementSnapshot = {
    ...node,
    attributes: reduceAttributes(attributesOf(node)),
    children: reduceChildren(node.children, node) as Array<NodeSnapshot>,
  };

  if (isEmptySeparator(element)) {
    return [];
  }

  if (
    isUnwrappedRowgroup(element) ||
    isTextParagraph(element) ||
    isRegionNamedByHeading(element)
  ) {
    return element.children.map(blockNode);
  }

  if (isInlineFormatting(element)) {
    return element.children.map(inlineNode);
  }

  if (isElementOfRole(element, "label")) {
    return unwrapLabel(element).map(blockNode);
  }

  if (isElementOfRole(element, "combobox")) {
    return [blockNode(removeCollapsedOptions(element))];
  }

  return [blockNode(element)];
}

function blockNode(node: CompactNode): ReducedNode {
  return { node, kind: "block" };
}

function inlineNode(node: CompactNode): ReducedNode {
  return { node, kind: isTextNode(node) ? "inline" : "block" };
}

function reduceAttributes(
  attributes: Record<string, unknown>,
): Record<string, unknown> {
  const value = attributes.value;
  const isEmptyControl = value === undefined || value === "";

  return Object.fromEntries(
    Object.entries(attributes).filter(([attributeName, attributeValue]) => {
      if (attributeValue === undefined) {
        return false;
      }

      // a placeholder is only visible while the control is empty
      if (attributeName === "placeholder") {
        return isEmptyControl;
      }

      return !EXTENDED_ATTRIBUTES.has(attributeName);
    }),
  );
}

/**
 * Merges text which became adjacent by unwrapping inline formatting.
 * Text from different blocks (e.g. paragraphs) is never merged.
 */
function mergeInlineTexts(nodes: Array<ReducedNode>): Array<CompactNode> {
  const mergedNodes: Array<ReducedNode> = [];

  for (const current of nodes) {
    const previous = mergedNodes.at(-1);

    if (
      previous !== undefined &&
      isTextNode(previous.node) &&
      isTextNode(current.node) &&
      previous.kind !== "block" &&
      current.kind !== "block" &&
      (previous.kind === "inline" || current.kind === "inline")
    ) {
      mergedNodes[mergedNodes.length - 1] = {
        node: mergeTexts(previous.node, current.node),
        kind: "inline",
      };
    } else {
      mergedNodes.push(current);
    }
  }

  return mergedNodes.map(({ node }) => node);
}

function mergeTexts(first: TextSnapshot, second: TextSnapshot): TextSnapshot {
  return { role: "text", name: `${first.name} ${second.name}` };
}

function isEmptySeparator(element: GenericElementSnapshot): boolean {
  return (
    isElementOfRole(element, "separator") &&
    isUnnamed(element) &&
    element.children.length === 0
  );
}

function isUnwrappedRowgroup(element: GenericElementSnapshot): boolean {
  return isElementOfRole(element, "rowgroup") && isUnnamed(element);
}

function isInlineFormatting(element: GenericElementSnapshot): boolean {
  return (
    isElementOfRole(element, INLINE_ROLES) &&
    isUnnamed(element) &&
    hasNoAttributes(attributesOf(element))
  );
}

function isTextParagraph(element: GenericElementSnapshot): boolean {
  const [singleChild] = element.children;
  return (
    isElementOfRole(element, "paragraph") &&
    isUnnamed(element) &&
    element.children.length === 1 &&
    singleChild !== undefined &&
    isTextNode(singleChild)
  );
}

function isRegionNamedByHeading(element: GenericElementSnapshot): boolean {
  const [firstChild] = element.children;
  return (
    isElementOfRole(element, "region") &&
    firstChild !== undefined &&
    isElementOfRole(firstChild, "heading") &&
    firstChild.name === element.name
  );
}

/**
 * Unwraps a label wrapping a single control and removes the label text which
 * is part of the control's name
 */
function unwrapLabel(label: GenericElementSnapshot): Array<CompactNode> {
  const controls = label.children.filter((child) =>
    isElementOfRole(child, LABELABLE_ROLES),
  );
  const [control] = controls;
  if (controls.length !== 1 || control === undefined) {
    return [label];
  }

  const controlName = control.name ?? "";
  return label.children.filter(
    (child) => !(isTextNode(child) && controlName.includes(child.name)),
  );
}

/**
 * A collapsed `<select>` shows only its value
 */
function removeCollapsedOptions(
  combobox: GenericElementSnapshot,
): GenericElementSnapshot {
  const { value, expanded } = attributesOf(combobox);
  if (value === undefined || expanded === true) {
    return combobox;
  }

  return {
    ...combobox,
    children: combobox.children.filter(
      (child) => !isElementOfRole(child, OPTION_ROLES),
    ),
  };
}

/**
 * Removes text-only labels which repeat the name of a sibling control, and a
 * legend which repeats the name of its group
 */
function removeRedundantLabels(
  nodes: Array<CompactNode>,
  parent: GenericElementSnapshot | undefined,
): Array<CompactNode> {
  const controlNames = new Set(
    nodes
      .filter((node) => isElementOfRole(node, LABELABLE_ROLES))
      .map((control) => control.name)
      .filter((name) => name !== undefined && name !== ""),
  );

  return nodes.filter((node, index) => {
    const labelText = textOnlyLabelText(node);
    if (labelText === undefined) {
      return true;
    }

    if (controlNames.has(labelText)) {
      return false;
    }

    return !(index === 0 && isLegendOf(labelText, parent));
  });
}

function textOnlyLabelText(node: CompactNode): string | undefined {
  if (
    !isElementOfRole(node, "label") ||
    node.children.length === 0 ||
    !node.children.every(isTextNode)
  ) {
    return undefined;
  }

  return textContentOf(node.children);
}

function isLegendOf(
  labelText: string,
  parent: GenericElementSnapshot | undefined,
): boolean {
  return (
    parent !== undefined &&
    isElementOfRole(parent, LEGEND_PARENT_ROLES) &&
    parent.name === labelText
  );
}

/**
 * Removes descriptions which repeat the text of a sibling, e.g. an error message
 * referenced by `aria-describedby`
 */
function removeDuplicatedDescriptions(
  nodes: Array<CompactNode>,
): Array<CompactNode> {
  const texts = nodes.map((node) => textContentOf([node]));

  return nodes.map((node, index) => {
    if (isTextNode(node)) {
      return node;
    }

    const { description, ...attributes } = attributesOf(node);
    const isDuplicated =
      typeof description === "string" &&
      description !== "" &&
      texts.some(
        (text, textIndex) => textIndex !== index && text === description,
      );

    return isDuplicated ? { ...node, attributes } : node;
  });
}
