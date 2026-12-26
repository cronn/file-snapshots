import type { ElementRole } from "../types/role";
import type { GenericElementSnapshot, SnapshotByRole } from "../types/snapshot";
import type { SnapshotTransformerContext } from "../types/transformer";
import type { CompactNode } from "../utils/compact";
import {
  attributesOf,
  hasNoAttributes,
  isElementOfRole,
  isTextNode,
  isUnnamed,
  textContentOf,
} from "../utils/compact";

import { isPlainElement, uniqueKeys } from "./compact-shape-utils";

interface TableShape {
  columns: Array<string>;
  sort: Record<string, unknown>;
  rows: Array<Array<GenericElementSnapshot>>;
}

const BODY_CELL_ROLES: Array<ElementRole> = ["cell", "gridcell", "rowheader"];

/**
 * Serializes a table or grid as an array of rows, each row being an object
 * keyed by column header. Repeated column headers are suffixed, e.g.
 * `"Price #2"`. Rows of unnamed rowgroups, e.g. `<thead>` or `<tbody>`, are
 * treated like rows of the table.
 *
 * Falls back to the default transformation when the structure is irregular,
 * e.g. for spanning cells or rows of different length, so that deviations
 * remain visible.
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   transformers: { table: compactTable, grid: compactTable },
 * });
 * // { "table": [{ "Product": "Laptop", "Qty": "1" }] }
 */
export function compactTable(
  snapshot: SnapshotByRole<"table" | "grid">,
  context: SnapshotTransformerContext,
): unknown {
  const table = snapshot as GenericElementSnapshot;
  const shape = resolveTableShape(table);
  if (shape === undefined) {
    return context.transform(snapshot);
  }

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

function resolveTableShape(
  table: GenericElementSnapshot,
): TableShape | undefined {
  if (!hasNoAttributes(attributesOf(table))) {
    return undefined;
  }

  const children = table.children.flatMap((child) =>
    isElementOfRole(child, "rowgroup") && isPlainElement(child)
      ? child.children
      : [child],
  );
  const rows = children.filter(
    (child): child is GenericElementSnapshot & typeof child =>
      isElementOfRole(child, "row") && isPlainElement(child),
  );
  if (rows.length !== children.length) {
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

  const columns = uniqueKeys(headerCells.map((cell) => cell.name ?? ""));
  if (columns === undefined) {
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
    headerCells.flatMap((cell, index): Array<[string, unknown]> => {
      const sortValue = attributesOf(cell).sort;
      return sortValue === undefined ? [] : [[columns[index] ?? "", sortValue]];
    }),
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
    (cell.children as Array<CompactNode>).every(isTextNode) &&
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

function transformCell(
  cell: GenericElementSnapshot,
  context: SnapshotTransformerContext,
): unknown {
  const [singleChild] = cell.children as Array<CompactNode>;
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

/**
 * Whether a cell is named by its text content, which is not the case when
 * e.g. its name is defined by `aria-label`
 */
function isNamedByContent(cell: GenericElementSnapshot): boolean {
  const textContent = textContentOf(cell.children);
  return isUnnamed(cell) || textContent === "" || textContent === cell.name;
}
