import { test } from "@playwright/test";
import { stripVTControlCharacters } from "node:util";

import { defineFileSnapshotMatchers, snapshotId } from "../src";

const expect = defineFileSnapshotMatchers();

const HEADER = snapshotId("layout/header", { global: true });
const FOOTER = snapshotId("layout/footer", { global: true });

const header = { banner: ["Home", "Cart"] };
const footer = { contentinfo: "Imprint" };

async function readFailureMessage(
  assertion: () => Promise<void>,
): Promise<string> {
  try {
    await assertion();
  } catch (error) {
    return stripVTControlCharacters((error as Error).message);
  }

  throw new Error("Expected assertion to fail.");
}

test.describe("include", () => {
  test("defines global snapshots", async () => {
    await expect(header).toMatchJsonFile(HEADER);
    await expect(footer).toMatchJsonFile(FOOTER);
  });

  test("replaces included snapshots with placeholders", async () => {
    await expect([header, { main: "Products" }, footer]).toMatchJsonFile({
      includes: [HEADER, FOOTER],
    });
  });

  test("applies includes of matcher config", async () => {
    const expectWithIncludes = defineFileSnapshotMatchers({
      includes: [HEADER],
    });

    await expectWithIncludes([header, footer]).toMatchJsonFile();
  });

  test("replaces includes of matcher config by matcher options", async () => {
    const expectWithIncludes = defineFileSnapshotMatchers({
      includes: [HEADER],
    });

    await expectWithIncludes([header, footer]).toMatchJsonFile({
      includes: [FOOTER],
    });
  });

  test("when snapshot does not match, shows included snapshots in diff", async () => {
    await expect([header]).toMatchJsonFile({ includes: [HEADER] });

    const message = await readFailureMessage(() =>
      expect([{ banner: ["Home", "Cart (1)"] }]).toMatchJsonFile({
        includes: [HEADER],
      }),
    );

    expect(message).toMatch(/^-\s+"Cart"$/m);
    expect(message).toMatch(/^\+\s+"Cart \(1\)"$/m);
    expect(message).not.toContain('"$include"');
  });

  test("resolves string as name", async () => {
    await expect({ main: "Products" }).toMatchJsonFile({ name: "main" });
    await expect([header, { main: "Products" }]).toMatchJsonFile({
      name: "page",
      includes: ["main"],
    });
  });
});

test.describe("base", () => {
  test("resolves base created in test across steps", async () => {
    const INITIAL = snapshotId("initial");

    await test.step("initial", async () => {
      await expect("first\nsecond").toMatchTextFile(INITIAL);
    });

    await test.step("changed", async () => {
      await expect("first\nchanged").toMatchTextFile({
        name: "changed",
        base: INITIAL,
      });
    });
  });
});
