import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { removeEmptyStatusRegions } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import { matchSemanticSnapshot } from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [removeEmptyStatusRegions],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("removes empty status regions", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <p>Form</p>
      <div role="status"></div>
      <output></output>
    `,
  );
});

test("keeps status regions with content or name", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <div role="status">Saved</div>
      <div role="status" aria-label="Save status"></div>
    `,
  );
});
