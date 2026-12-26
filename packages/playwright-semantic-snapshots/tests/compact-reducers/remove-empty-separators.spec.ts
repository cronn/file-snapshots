import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { removeEmptySeparators } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import { matchSemanticSnapshot } from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [removeEmptySeparators],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("removes empty separators", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <p>Before</p>
      <hr />
      <p>After</p>
    `,
  );
});

test("keeps separators with content", async ({ page }) => {
  await matchReducedSnapshot(page, html`<div role="separator">or</div>`);
});
