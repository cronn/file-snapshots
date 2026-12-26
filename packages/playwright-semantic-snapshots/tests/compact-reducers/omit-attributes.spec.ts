import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { omitAttributes } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import { matchSemanticSnapshot } from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [omitAttributes(["extended"])],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("removes extended attributes", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <h1>Heading</h1>
      <a href="/orders" aria-current="page">Orders</a>
      <button aria-haspopup="menu">Options</button>
      <select aria-label="Fruits" multiple>
        <option>Apple</option>
      </select>
      <div role="dialog" aria-modal="true" aria-label="Dialog">Content</div>
    `,
  );
});

test("keeps user-facing state", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <input aria-label="Name" value="Jane" required aria-invalid="true" />
      <input aria-label="ID" value="42" readonly />
      <input type="checkbox" aria-label="Agree" checked disabled />
      <button aria-pressed="true">Bold</button>
      <button aria-expanded="false">Menu</button>
      <div role="tablist">
        <div role="tab" aria-selected="true">Tab</div>
      </div>
    `,
  );
});
