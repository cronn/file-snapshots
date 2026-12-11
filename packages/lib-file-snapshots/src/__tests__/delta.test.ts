import path from "node:path";
import { type TestContext, describe, expect, test } from "vitest";

import { applyDelta, createDelta, parseDelta } from "../references/delta";
import { normalizeFileName } from "../utils/file";
import { SNAPSHOTS_DIR, resolveTestContext } from "../utils/test";

const BASE = [
  "| Name   | Price |",
  "| ------ | ----- |",
  "| Pear   | 2     |",
  "| Apple  | 1     |",
  "| Cherry | 3     |",
  "",
].join("\n");

const SORTED = [
  "| Name ⯅ | Price |",
  "| ------ | ----- |",
  "| Apple  | 1     |",
  "| Cherry | 3     |",
  "| Pear   | 2     |",
  "",
].join("\n");

async function snapshotDelta(
  context: TestContext,
  base: string,
  value: string,
): Promise<void> {
  const { testFileName, testName } = resolveTestContext(context);
  const delta = createDelta({
    baseFileName: "tests/feature/initial.md",
    fileName: "tests/feature/sorted.md",
    base,
    value,
  });

  await expect(delta).toMatchFileSnapshot(
    path.join(
      ".",
      SNAPSHOTS_DIR,
      testFileName,
      `${normalizeFileName(testName)}.md.diff`,
    ),
  );

  const { hunks } = parseDelta(delta);
  expect(applyDelta(base, hunks)).toBe(value);
}

describe("createDelta", () => {
  test("when value differs from base, contains hunks", async (context) => {
    await snapshotDelta(context, BASE, SORTED);
  });

  test("when value equals base, contains only file headers", async (context) => {
    await snapshotDelta(context, BASE, BASE);
  });

  test("when base is empty, contains added lines", async (context) => {
    await snapshotDelta(context, "", BASE);
  });

  test("does not escape non-ASCII characters in file names", () => {
    expect(
      createDelta({
        baseFileName: "tests/Größe/initial.md",
        fileName: "tests/Größe/sorted.md",
        base: BASE,
        value: BASE,
      }),
    ).toBe("--- tests/Größe/initial.md\n+++ tests/Größe/sorted.md\n");
  });
});

describe("parseDelta", () => {
  test("returns file name of base and hunks", () => {
    expect(
      parseDelta("--- base.md\n+++ value.md\n@@ -1,1 +1,1 @@\n-a\n+b\n"),
    ).toStrictEqual({
      baseFileName: "base.md",
      fileName: "value.md",
      hunks: "@@ -1,1 +1,1 @@\n-a\n+b\n",
    });
  });

  test("when file headers are missing, throws error", () => {
    expect(() => parseDelta("@@ -1,1 +1,1 @@\n-a\n+b\n")).toThrowError(
      "Invalid delta snapshot: missing file headers.",
    );
  });
});

describe("applyDelta", () => {
  test("when lines of base have shifted, applies hunks at shifted position", () => {
    expect(applyDelta("added\na\nb\n", "@@ -1,2 +1,2 @@\n a\n-b\n+c\n")).toBe(
      "added\na\nc\n",
    );
  });

  test("when delta does not apply to base, returns undefined", () => {
    expect(applyDelta("x\n", "@@ -1,1 +1,1 @@\n-a\n+b\n")).toBeUndefined();
  });
});
