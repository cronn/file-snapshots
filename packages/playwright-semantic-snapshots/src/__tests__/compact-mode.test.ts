import { describe, expect, test } from "vitest";

import { compactMode } from "../playwright/compact-mode";
import { compactList } from "../transformers/compact-list";
import { compactTable } from "../transformers/compact-table";
import type { NodeSnapshot } from "../types/snapshot";
import { excludeRole } from "../utils/predicates";

function identity(snapshots: Array<NodeSnapshot>): Array<NodeSnapshot> {
  return snapshots;
}

function serializeName(snapshot: NodeSnapshot): unknown {
  return snapshot.name;
}

describe("compactMode", () => {
  test("applies compact reducers and transformers", () => {
    const options = compactMode();

    expect(options.reducers).not.toHaveLength(0);
    expect(options.transformers).toMatchObject({
      list: compactList,
      table: compactTable,
    });
  });

  test("applies specified reducers after compact reducers", () => {
    const options = compactMode({ reducers: [identity] });

    expect(options.reducers).toHaveLength(
      (compactMode().reducers ?? []).length + 1,
    );
    expect(options.reducers?.at(-1)).toBe(identity);
  });

  test("applies specified transformers instead of compact transformers", () => {
    const options = compactMode({ transformers: { list: serializeName } });

    expect(options.transformers).toMatchObject({
      list: serializeName,
      table: compactTable,
    });
  });

  test("passes other options through", () => {
    const filter = excludeRole("img");
    const options = compactMode({ name: "address", filter });

    expect(options).toMatchObject({ name: "address", filter });
  });
});
