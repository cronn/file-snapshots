import path from "node:path";
import { describe, expect, test } from "vitest";

import { snapshotId } from "../references/snapshot-id";

const RESOLVER_PARAMS = {
  testPath: "tests/feature",
  titlePath: ["describe", "test", "step"],
};

describe("snapshotId", () => {
  test("when option global is set, resolves name in global directory", () => {
    const { name, resolveFilePath } = snapshotId("layout/header", {
      global: true,
    });

    expect(name).toBe("layout/header");
    expect(resolveFilePath(RESOLVER_PARAMS)).toBe(
      path.join("__global__", "layout", "header"),
    );
  });

  test("when no test is running, resolves name in directory of test file using the ID", () => {
    const { resolveFilePath } = snapshotId("shared");

    expect(resolveFilePath(RESOLVER_PARAMS)).toBe(
      path.join("tests", "feature", "shared"),
    );
  });
});
