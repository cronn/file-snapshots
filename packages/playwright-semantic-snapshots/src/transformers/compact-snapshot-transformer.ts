import type { ElementRole } from "../types/role";
import type { GenericElementSnapshot, NodeSnapshot } from "../types/snapshot";
import type { SnapshotTransformerContext } from "../types/transformer";

import type { CompactNode } from "./compact-utils";
import {
  attributesOf,
  hasNoAttributes,
  isElementOfRole,
  isTextNode,
  isUnnamed,
  textContentOf,
} from "./compact-utils";
import { semanticSnapshotTransformer } from "./semantic-snapshot-transformer";

interface TableShape {
  columns: Array<string>;
  sort: Record<string, unknown>;
  rows: Array<Array<GenericElementSnapshot>>;
}

type DescriptionListEntry = [
  term: string,
  definitions: Array<GenericElementSnapshot>,
];

const BODY_CELL_ROLES: Array<ElementRole> = ["cell", "gridcell", "rowheader"];

/** Page text which cannot be used as object key in all JSON tooling */
const RESERVED_KEYS = new Set(["__proto__"]);

/**
 * Transforms lists, tables and description lists of regular structure into
 * compact shapes, and every other snapshot like the default transformation.
 *
 * Each shape falls back to the default transformation when the markup is
 * irregular, so that deviations remain visible.
 */
export function compactSnapshotTransformer(
  snapshot: NodeSnapshot,
  context: SnapshotTransformerContext,
): unknown {
  return (
    transformCompactShape(snapshot, context) ??
    semanticSnapshotTransformer(snapshot, context)
  );
}

function transformCompactShape(
  node: CompactNode,
  context: SnapshotTransformerContext,
): unknown {
  if (isElementOfRole(node, "list")) {
    const items = resolveListItems(node);
    return items && transformList(items, context);
  }

  if (isElementOfRole(node, ["table", "grid"])) {
    const table = resolveTableShape(node);
    return table && transformTable(node, table, context);
  }

  if (isElementOfRole(node, "descriptionlist")) {
    const entries = resolveDescriptionListEntries(node);
    return entries && transformDescriptionList(entries, context);
  }

  return undefined;
}

function resolveListItems(
  list: GenericElementSnapshot,
): Array<GenericElementSnapshot> | undefined {
  if (!isPlainElement(list) || list.children.length === 0) {
    return undefined;
  }

  const items = list.children.filter(
    (child): child is GenericElementSnapshot & NodeSnapshot =>
      isElementOfRole(child, "listitem") && isPlainElement(child),
  );

  return items.length === list.children.length ? items : undefined;
}

function transformList(
  items: Array<GenericElementSnapshot>,
  context: SnapshotTransformerContext,
): unknown {
  return {
    list: items.map((item) =>
      transformContent(item.children, "listitem", context),
    ),
  };
}

function resolveTableShape(
  table: GenericElementSnapshot,
): TableShape | undefined {
  if (!hasNoAttributes(attributesOf(table))) {
    return undefined;
  }

  const rows = table.children.filter(
    (child): child is GenericElementSnapshot & NodeSnapshot =>
      isElementOfRole(child, "row") && isPlainElement(child),
  );
  if (rows.length !== table.children.length) {
    return undefined;
  }

  const [headerRow, ...bodyRows] = rows;
  if (headerRow === undefined || bodyRows.length === 0) {
    return undefined;
  }

  const headerCells = headerRow.children as Array<CompactNode>;
  if (headerCells.length === 0 || !headerCells.every(isTextColumnHeader)) {
    return undefined;
  }

  const columns = headerCells.map((cell) => cell.name ?? "");
  if (!areValidKeys(columns)) {
    return undefined;
  }

  const bodyCells = bodyRows.map((row) => row.children as Array<CompactNode>);
  const isRegularBody = bodyCells.every(
    (cells) => cells.length === columns.length && cells.every(isPlainBodyCell),
  );
  if (!isRegularBody) {
    return undefined;
  }

  const sort = Object.fromEntries(
    headerCells
      .filter((cell) => attributesOf(cell).sort !== undefined)
      .map((cell) => [cell.name ?? "", attributesOf(cell).sort]),
  );

  return {
    columns,
    sort,
    rows: bodyCells as Array<Array<GenericElementSnapshot>>,
  };
}

function isTextColumnHeader(cell: CompactNode): cell is GenericElementSnapshot {
  if (!isElementOfRole(cell, "columnheader")) {
    return false;
  }

  const { sort: _sort, ...otherAttributes } = attributesOf(cell);
  return (
    hasNoAttributes(otherAttributes) &&
    cell.children.every(isTextNode) &&
    isNamedByContent(cell)
  );
}

function isPlainBodyCell(cell: CompactNode): boolean {
  return (
    isElementOfRole(cell, BODY_CELL_ROLES) &&
    hasNoAttributes(attributesOf(cell)) &&
    isNamedByContent(cell)
  );
}

function transformTable(
  table: GenericElementSnapshot,
  shape: TableShape,
  context: SnapshotTransformerContext,
): unknown {
  const rows = shape.rows.map((cells) =>
    Object.fromEntries(
      cells.map((cell, index): [string, unknown] => [
        shape.columns[index] ?? "",
        transformCell(cell, context),
      ]),
    ),
  );
  const sortAttribute =
    Object.keys(shape.sort).length === 0 ? {} : { sort: shape.sort };

  if (isUnnamed(table)) {
    return { [table.role]: rows, ...sortAttribute };
  }

  return { [table.role]: table.name, ...sortAttribute, children: rows };
}

function transformCell(
  cell: GenericElementSnapshot,
  context: SnapshotTransformerContext,
): unknown {
  const [singleChild] = cell.children;
  const isTextOfName =
    cell.children.length === 1 &&
    singleChild !== undefined &&
    isTextNode(singleChild) &&
    singleChild.name === cell.name;

  if (cell.children.length === 0 || isTextOfName) {
    return cell.name ?? "";
  }

  const children = cell.children.map((child) => context.transform(child));
  return children.length === 1 ? children[0] : children;
}

function resolveDescriptionListEntries(
  descriptionList: GenericElementSnapshot,
): Array<DescriptionListEntry> | undefined {
  if (
    !isPlainElement(descriptionList) ||
    descriptionList.children.length === 0
  ) {
    return undefined;
  }

  const entries: Array<DescriptionListEntry> = [];

  for (const child of descriptionList.children as Array<CompactNode>) {
    if (
      !isElementOfRole(child, ["term", "definition"]) ||
      !isPlainElement(child)
    ) {
      return undefined;
    }

    if (isElementOfRole(child, "term")) {
      const term = textContentOf(child.children);
      const isTextTerm = child.children.every(isTextNode);
      const terms = [...entries.map(([existingTerm]) => existingTerm), term];
      if (!isTextTerm || !areValidKeys(terms)) {
        return undefined;
      }

      entries.push([term, []]);
      continue;
    }

    const currentEntry = entries.at(-1);
    if (currentEntry === undefined) {
      return undefined;
    }

    currentEntry[1].push(child);
  }

  const hasTermWithoutDefinition = entries.some(
    ([, definitions]) => definitions.length === 0,
  );

  return hasTermWithoutDefinition ? undefined : entries;
}

function transformDescriptionList(
  entries: Array<DescriptionListEntry>,
  context: SnapshotTransformerContext,
): unknown {
  return {
    descriptionlist: Object.fromEntries(
      entries.map(([term, definitions]) => {
        const values = definitions.map((definition) =>
          transformContent(definition.children, "definition", context),
        );
        return [term, values.length === 1 ? values[0] : values];
      }),
    ),
  };
}

/**
 * Transforms the content of a list item or definition into a single value.
 * Content with multiple children keeps its role to avoid nested arrays.
 */
function transformContent(
  children: Array<NodeSnapshot>,
  role: ElementRole,
  context: SnapshotTransformerContext,
): unknown {
  const [singleChild] = children;

  if (singleChild === undefined) {
    return "";
  }

  if (children.length === 1) {
    return context.transform(singleChild);
  }

  return { [role]: children.map((child) => context.transform(child)) };
}

/**
 * Whether a cell is named by its text content, which is not the case when
 * e.g. its name is defined by `aria-label`
 */
function isNamedByContent(cell: GenericElementSnapshot): boolean {
  const textContent = textContentOf(cell.children);
  return isUnnamed(cell) || textContent === "" || textContent === cell.name;
}

/**
 * Keys must be non-empty and unique, so that every element remains visible
 */
function areValidKeys(keys: Array<string>): boolean {
  return (
    keys.every((key) => key !== "" && !RESERVED_KEYS.has(key)) &&
    new Set(keys).size === keys.length
  );
}

function isPlainElement(element: GenericElementSnapshot): boolean {
  return isUnnamed(element) && hasNoAttributes(attributesOf(element));
}
