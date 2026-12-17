import { describe, expect, test } from "vitest";

import { SnapshotSerializer } from "../playwright/snapshot-serializer";
import { compactDescriptionList } from "../transformers/compact-description-list";
import { compactList } from "../transformers/compact-list";
import { compactTable } from "../transformers/compact-table";
import type { NodeSnapshot } from "../types/snapshot";
import { elementSnapshot, textSnapshot } from "../utils/factories";

function compactSnapshot(snapshots: Array<NodeSnapshot>): unknown {
  return new SnapshotSerializer({
    transformers: {
      list: compactList,
      table: compactTable,
      descriptionlist: compactDescriptionList,
    },
  }).transform(snapshots);
}

describe("compact transformers", () => {
  test("ignores undefined attributes", () => {
    expect(
      compactSnapshot([
        elementSnapshot({
          role: "list",
          attributes: { description: undefined },
          children: [
            elementSnapshot({
              role: "listitem",
              attributes: { current: undefined },
              children: [textSnapshot("Apple")],
            }),
          ],
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });

  test("falls back for list item with attributes", () => {
    expect(
      compactSnapshot([
        elementSnapshot({
          role: "list",
          children: [
            elementSnapshot({
              role: "listitem",
              name: "Apple",
              children: [textSnapshot("Apple")],
            }),
            elementSnapshot({
              role: "listitem",
              attributes: { current: true },
              children: [textSnapshot("Pear")],
            }),
          ],
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });

  test("falls back for named description list elements", () => {
    expect(
      compactSnapshot([
        elementSnapshot({
          role: "descriptionlist",
          children: [
            elementSnapshot({
              role: "term",
              children: [textSnapshot("Color")],
            }),
            elementSnapshot({
              role: "definition",
              name: "Favorite color",
              children: [textSnapshot("Red")],
            }),
          ],
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });

  test("falls back for table with attributes", () => {
    expect(
      compactSnapshot([
        elementSnapshot({
          role: "table",
          attributes: { description: "Order items" },
          children: [
            elementSnapshot({
              role: "row",
              children: [
                elementSnapshot({ role: "columnheader", name: "Product" }),
              ],
            }),
            elementSnapshot({
              role: "row",
              children: [elementSnapshot({ role: "cell", name: "Laptop" })],
            }),
          ],
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });

  test("falls back for table with named rowgroup", () => {
    expect(
      compactSnapshot([
        elementSnapshot({
          role: "table",
          children: [
            elementSnapshot({
              role: "rowgroup",
              name: "Products",
              children: [
                elementSnapshot({
                  role: "row",
                  children: [
                    elementSnapshot({ role: "columnheader", name: "Product" }),
                  ],
                }),
                elementSnapshot({
                  role: "row",
                  children: [elementSnapshot({ role: "cell", name: "Laptop" })],
                }),
              ],
            }),
          ],
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });
});
