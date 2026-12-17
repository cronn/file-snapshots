import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { unwrapRowgroups } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import { matchSemanticSnapshot } from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [unwrapRowgroups],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("unwraps rowgroups", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <table>
        <tbody>
          <tr>
            <td>Cell</td>
          </tr>
        </tbody>
      </table>
    `,
  );
});
