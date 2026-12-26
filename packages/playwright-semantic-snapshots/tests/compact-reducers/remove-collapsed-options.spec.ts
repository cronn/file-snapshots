import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { removeCollapsedOptions } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import { matchSemanticSnapshot } from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [removeCollapsedOptions],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("removes options of a collapsed select", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <label>
        Country
        <select>
          <option>Germany</option>
          <optgroup label="Other">
            <option selected>France</option>
          </optgroup>
        </select>
      </label>
    `,
  );
});

test("keeps options of an expanded combobox", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <div role="combobox" aria-label="Country" aria-expanded="true">
        <div role="option" aria-selected="true">France</div>
      </div>
    `,
  );
});

test("keeps options of a select without value", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <select aria-label="Country">
        <option disabled>Germany</option>
      </select>
    `,
  );
});

test("keeps options of a listbox", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <select aria-label="Fruits" multiple>
        <option selected>Apple</option>
        <option>Pear</option>
      </select>
    `,
  );
});
