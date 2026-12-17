import { describe, expect, test } from "vitest";

import { SnapshotSerializer } from "../playwright/snapshot-serializer";
import type { SnapshotReducer } from "../types/reducer";
import type { NodeSnapshot } from "../types/snapshot";
import { elementSnapshot, textSnapshot } from "../utils/factories";
import { getTextContent } from "../utils/text";

describe("role-based transform", () => {
  const nestedLists = [
    elementSnapshot({
      role: "list",
      children: [
        elementSnapshot({
          role: "listitem",
          children: [
            elementSnapshot({
              role: "list",
              children: [
                elementSnapshot({
                  role: "listitem",
                  children: [textSnapshot("Apple")],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ] as Array<NodeSnapshot>;

  test("applies role-based transformers to descendants", () => {
    const serializer = new SnapshotSerializer({
      transformers: {
        list: (snapshot, { transform }) => ({
          items: snapshot.children.map(transform),
        }),
        listitem: (snapshot, { transform }) => ({
          item: snapshot.children.map(transform),
        }),
        text: (snapshot) => getTextContent([snapshot]).toUpperCase(),
      },
    });

    expect(serializer.transform(nestedLists)).toMatchJsonFile();
  });

  test("applies default transformation to a copy of the transformed snapshot", () => {
    const serializer = new SnapshotSerializer({
      transformers: {
        list: (snapshot, { transform }) =>
          transform({ ...snapshot, name: "Fruits" }),
      },
    });

    expect(serializer.transform(nestedLists)).toMatchJsonFile();
  });
});

describe("reducers", () => {
  test("reduces the children of every element bottom-up", () => {
    const reducedParents: Array<string | undefined> = [];
    function recordParent(
      ...[snapshots, parent]: Parameters<SnapshotReducer>
    ): ReturnType<SnapshotReducer> {
      reducedParents.push(parent?.role);
      return snapshots;
    }

    new SnapshotSerializer({ reducers: [recordParent] }).transform([
      elementSnapshot({
        role: "main",
        children: [
          elementSnapshot({
            role: "list",
            children: [
              elementSnapshot({
                role: "listitem",
                children: [textSnapshot("Apple")],
              }),
            ],
          }),
        ],
      }),
    ] as Array<NodeSnapshot>);

    expect(reducedParents).toEqual(["listitem", "list", "main", undefined]);
  });
});
