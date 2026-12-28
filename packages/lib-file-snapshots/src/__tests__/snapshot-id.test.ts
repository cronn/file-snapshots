import path from "node:path";
import { describe, expect, test } from "vitest";

import { resolveNameAsFileSuffix } from "../matcher/file-path-resolver";
import {
  createSnapshotId,
  resolveSnapshotReference,
} from "../references/snapshot-id";
import type { FilePathResolverParams } from "../types/matcher";

const RESOLVER_PARAMS: FilePathResolverParams = {
  testPath: "tests/feature",
  titlePath: ["describe", "test", "step"],
};

const CONTEXT = {
  testPath: "tests/context",
  titlePath: ["describe", "test"],
};

describe("createSnapshotId", () => {
  test("when option global is set, resolves name in global directory", () => {
    const { name, resolveFilePath } = createSnapshotId(
      "header",
      { global: true },
      CONTEXT,
    );

    expect(name).toBe("header");
    expect(resolveFilePath(RESOLVER_PARAMS)).toBe(
      path.join("__global__", "header"),
    );
  });

  test("when created outside of tests, resolves name in directory of test file using the ID", () => {
    const { resolveFilePath } = createSnapshotId("empty cart", {}, undefined);

    expect(resolveFilePath(RESOLVER_PARAMS)).toBe(
      path.join("tests", "feature", "empty_cart"),
    );
  });

  test("when created inside of test, resolves name in directory of that test", () => {
    const { resolveFilePath } = createSnapshotId("initial", {}, CONTEXT);

    expect(resolveFilePath(RESOLVER_PARAMS)).toBe(
      path.join("tests", "context", "describe", "test", "initial"),
    );
  });

  test("does not treat backslash as separator", () => {
    const { resolveFilePath } = createSnapshotId(
      "layout\\header",
      { global: true },
      undefined,
    );

    expect(resolveFilePath(RESOLVER_PARAMS)).toBe(
      path.join("__global__", "layoutheader"),
    );
  });

  test("stores segments of name as directories", () => {
    const { resolveFilePath } = createSnapshotId(
      "layout/main header",
      { global: true },
      undefined,
    );

    expect(resolveFilePath(RESOLVER_PARAMS)).toBe(
      path.join("__global__", "layout", "main_header"),
    );
  });

  test("when name is empty, throws error", () => {
    expect(() => createSnapshotId("/", {}, undefined)).toThrowError(
      "Invalid snapshot name '/'.",
    );
  });
});

describe("resolveSnapshotReference", () => {
  test("when reference is string, resolves it like name with given resolver", () => {
    expect(
      resolveSnapshotReference(
        "initial",
        RESOLVER_PARAMS,
        resolveNameAsFileSuffix,
      ),
    ).toBe(path.join("tests", "feature", "describe", "test", "step_initial"));
  });

  test("when reference is snapshot ID, resolves it with own resolver", () => {
    expect(
      resolveSnapshotReference(
        createSnapshotId("header", { global: true }, undefined),
        RESOLVER_PARAMS,
        resolveNameAsFileSuffix,
      ),
    ).toBe(path.join("__global__", "header"));
  });
});
