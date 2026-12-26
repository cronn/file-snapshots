import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { removeObsoletePlaceholders } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import {
  expect,
  matchSemanticSnapshot,
  semanticSnapshotOfContent,
} from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [removeObsoletePlaceholders],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("keeps placeholder of an empty control", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`<textarea aria-label="Notes" placeholder="Optional"></textarea>`,
  );
});

test("removes placeholder of a filled control", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`<input
      aria-label="Notes"
      placeholder="Optional"
      value="Ring twice"
    />`,
  );
});

const DISTINGUISHABLE_PAIRS: Array<
  [title: string, first: string, second: string]
> = [
  [
    "placeholder and value",
    html`<input aria-label="Notes" placeholder="Optional" />`,
    html`<input aria-label="Notes" value="Optional" />`,
  ],
];

for (const [title, first, second] of DISTINGUISHABLE_PAIRS) {
  test(`distinguishes ${title}`, async ({ page }) => {
    const firstSnapshot = await semanticSnapshotOfContent(page, first, OPTIONS);
    const secondSnapshot = await semanticSnapshotOfContent(
      page,
      second,
      OPTIONS,
    );

    expect(firstSnapshot).not.toEqual(secondSnapshot);
  });
}
