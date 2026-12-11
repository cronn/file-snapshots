import path from "node:path";
import { type TestContext, describe, expect, test } from "vitest";

import { JsonSerializer } from "../serializers/json-serializer";
import type { SnapshotInclude } from "../types/reference";
import { normalizeFileName } from "../utils/file";
import { SNAPSHOTS_DIR, resolveTestContext } from "../utils/test";

const serializer = new JsonSerializer();

function include(id: string, value: unknown): SnapshotInclude {
  return { id, value: serializer.serialize(value) };
}

async function snapshotIncludes(
  context: TestContext,
  value: unknown,
  includes: Array<SnapshotInclude>,
): Promise<void> {
  const { testFileName, testName } = resolveTestContext(context);
  const serializedValue = serializer.applyIncludes(
    serializer.serialize(value),
    includes,
  );

  await expect(serializedValue).toMatchFileSnapshot(
    path.join(
      ".",
      SNAPSHOTS_DIR,
      testFileName,
      `${normalizeFileName(testName)}.json`,
    ),
  );
}

const HEADER = { banner: [{ link: "Home" }, { link: "Cart" }] };
const FOOTER = { contentinfo: "Imprint" };
const MAIN = { main: { heading: "Products" } };

test("replaces equal subtrees with placeholders", async (context) => {
  await snapshotIncludes(
    context,
    [HEADER, MAIN, FOOTER],
    [include("header", HEADER), include("footer", FOOTER)],
  );
});

test("replaces nested subtrees", async (context) => {
  await snapshotIncludes(context, { page: { layout: [HEADER, MAIN] } }, [
    include("header", HEADER),
  ]);
});

test("replaces every occurrence", async (context) => {
  await snapshotIncludes(
    context,
    [FOOTER, MAIN, FOOTER],
    [include("footer", FOOTER)],
  );
});

test("replaces root value", async (context) => {
  await snapshotIncludes(context, HEADER, [include("header", HEADER)]);
});

test("does not replace deviating subtrees", async (context) => {
  await snapshotIncludes(
    context,
    [{ banner: [{ link: "Home" }, { link: "Cart (1)" }] }, MAIN],
    [include("header", HEADER)],
  );
});

test("does not replace slices of arrays", async (context) => {
  await snapshotIncludes(
    context,
    { list: ["first", "second", "third", "fourth"] },
    [include("middle", ["second", "third"])],
  );
});

test("replaces larger subtrees before their children", async (context) => {
  await snapshotIncludes(
    context,
    [HEADER, MAIN],
    [
      include("links", [{ link: "Home" }, { link: "Cart" }]),
      include("header", HEADER),
    ],
  );
});

test("matches includes in given order", async (context) => {
  await snapshotIncludes(
    context,
    [FOOTER],
    [include("first", FOOTER), include("second", FOOTER)],
  );
});

test("ignores empty arrays and objects", async (context) => {
  await snapshotIncludes(context, { list: [], object: {} }, [
    include("empty array", []),
    include("empty object", {}),
  ]);
});

test("preserves keys matching object prototype properties", async (context) => {
  const value = Object.fromEntries<unknown>([
    ["__proto__", [HEADER]],
    ["toString", MAIN],
  ]);
  await snapshotIncludes(context, value, [include("header", HEADER)]);
});

test("when included snapshot is not valid JSON, throws error", () => {
  expect(() =>
    serializer.applyIncludes(serializer.serialize([HEADER]), [
      { id: "header", value: "invalid" },
    ]),
  ).toThrowError("Included snapshot 'header' does not contain valid JSON.");
});

test("finds placeholders of included snapshots", () => {
  expect(
    serializer.findIncludes(
      serializer.serialize([
        { $include: "header" },
        { main: [{ $include: "teaser" }] },
        { $include: "footer", other: "value" },
      ]),
    ),
  ).toStrictEqual(["header", "teaser"]);
});

test("when value is not valid JSON, finds no placeholders", () => {
  expect(serializer.findIncludes("--- base.json")).toStrictEqual([]);
});

describe("expandIncludes", () => {
  test("replaces placeholders of included snapshots with their values", () => {
    const value = serializer.serialize([{ $include: "header" }, MAIN]);

    expect(serializer.expandIncludes(value, [include("header", HEADER)])).toBe(
      serializer.serialize([HEADER, MAIN]),
    );
  });

  test("preserves placeholders of other snapshots", () => {
    const value = serializer.serialize([
      { $include: "header" },
      { $include: "footer" },
    ]);

    expect(serializer.expandIncludes(value, [include("header", HEADER)])).toBe(
      serializer.serialize([HEADER, { $include: "footer" }]),
    );
  });

  test("when value contains no placeholders of included snapshots, returns value unchanged", () => {
    const value = '[{"$include":"footer"}]';

    expect(serializer.expandIncludes(value, [include("header", HEADER)])).toBe(
      value,
    );
  });

  test("when value is not valid JSON, returns value unchanged", () => {
    expect(
      serializer.expandIncludes("--- base.json", [include("header", HEADER)]),
    ).toBe("--- base.json");
  });
});
