import { describe, expect, test } from "vitest";

import { removeNodes, unwrapNodes } from "../reducers/factories";
import type { NodeSnapshot } from "../types/snapshot";
import { elementSnapshot, textSnapshot } from "../utils/factories";
import { includeRole } from "../utils/predicates";

const SNAPSHOTS = [
  elementSnapshot({
    role: "group",
    children: [elementSnapshot({ role: "button", name: "Apple" })],
  }),
  textSnapshot("Pear"),
] as Array<NodeSnapshot>;

describe("removeNodes", () => {
  test("removes snapshots matching the predicate", () => {
    expect(removeNodes(includeRole("group"))(SNAPSHOTS, undefined)).toEqual([
      textSnapshot("Pear"),
    ]);
  });
});

describe("unwrapNodes", () => {
  test("replaces elements matching the predicate by their children", () => {
    expect(unwrapNodes(includeRole("group"))(SNAPSHOTS, undefined)).toEqual([
      elementSnapshot({ role: "button", name: "Apple" }),
      textSnapshot("Pear"),
    ]);
  });

  test("keeps text snapshots", () => {
    expect(unwrapNodes(() => true)(SNAPSHOTS, undefined)).toEqual([
      elementSnapshot({ role: "button", name: "Apple" }),
      textSnapshot("Pear"),
    ]);
  });
});
