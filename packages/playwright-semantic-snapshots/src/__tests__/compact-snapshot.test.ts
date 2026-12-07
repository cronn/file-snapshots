import { describe, expect, test } from "vitest";

import { SnapshotSerializer } from "../playwright/snapshot-serializer";
import type { NodeSnapshot } from "../types/snapshot";
import { elementSnapshot, textSnapshot } from "../utils/factories";

function compactSnapshot(snapshots: Array<NodeSnapshot>): unknown {
  return new SnapshotSerializer({ compact: true }).transform(snapshots);
}

describe("compact snapshot", () => {
  test("ignores undefined attributes", () => {
    expect(
      compactSnapshot([
        elementSnapshot({
          role: "textbox",
          name: "Notes",
          attributes: { value: undefined, placeholder: "Optional" },
        }),
        elementSnapshot({
          role: "list",
          attributes: { description: undefined },
          children: [
            elementSnapshot({
              role: "listitem",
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

  test("applies reductions to nested elements", () => {
    expect(
      compactSnapshot([
        elementSnapshot({
          role: "main",
          children: [
            elementSnapshot({
              role: "region",
              name: "Items",
              children: [
                elementSnapshot({
                  role: "heading",
                  name: "Items",
                  attributes: { level: 2 },
                  children: [textSnapshot("Items")],
                }),
                elementSnapshot({
                  role: "list",
                  children: [
                    elementSnapshot({
                      role: "listitem",
                      children: [
                        elementSnapshot({
                          role: "paragraph",
                          children: [
                            elementSnapshot({
                              role: "strong",
                              children: [textSnapshot("Apple")],
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });
});
