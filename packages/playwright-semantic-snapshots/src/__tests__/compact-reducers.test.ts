import { describe, expect, test } from "vitest";

import { SnapshotSerializer } from "../playwright/snapshot-serializer";
import { omitAttributes } from "../reducers/omit-attributes";
import { removeObsoletePlaceholders } from "../reducers/remove-obsolete-placeholders";
import { unwrapRowgroups } from "../reducers/unwrap-rowgroups";
import type { SnapshotReducer } from "../types/reducer";
import type { NodeSnapshot } from "../types/snapshot";
import { elementSnapshot } from "../utils/factories";

function reduce(
  reducer: SnapshotReducer,
  snapshots: Array<NodeSnapshot>,
): unknown {
  return new SnapshotSerializer({ reducers: [reducer] }).transform(snapshots);
}

describe("omitAttributes", () => {
  test("removes attributes of the specified kinds", () => {
    expect(
      reduce(omitAttributes(["extended", "structure"]), [
        elementSnapshot({
          role: "link",
          name: "Home",
          attributes: { url: "/", current: "page" },
        }),
        elementSnapshot({
          role: "cell",
          name: "Laptop",
          attributes: { colSpan: 2 },
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });
});

describe("removeObsoletePlaceholders", () => {
  test("keeps placeholder of a control with undefined value", () => {
    expect(
      reduce(removeObsoletePlaceholders, [
        elementSnapshot({
          role: "textbox",
          name: "Notes",
          attributes: { value: undefined, placeholder: "Optional" },
        }),
      ] as Array<NodeSnapshot>),
    ).toMatchJsonFile();
  });
});

describe("unwrapRowgroups", () => {
  test("keeps named rowgroups", () => {
    expect(
      reduce(unwrapRowgroups, [
        elementSnapshot({
          role: "table",
          children: [
            elementSnapshot({
              role: "rowgroup",
              name: "Products",
              children: [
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
