import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { unwrapTextParagraphs } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import { matchSemanticSnapshot } from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [unwrapTextParagraphs],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("collapses text-only paragraphs", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <p>First</p>
      <p>Second</p>
    `,
  );
});

test("keeps paragraphs with elements", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`<p>Read the <a href="/terms">terms</a></p>`,
  );
});
