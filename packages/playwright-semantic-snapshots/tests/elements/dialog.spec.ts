import test from "@playwright/test";

import { html, setupSnapshotTest } from "@cronn/test-utils/playwright";

import { rawSnapshot } from "../../src/playwright/snapshot";
import {
  expect,
  matchEmptyRawElementSnapshot,
  matchRawElementSnapshot,
} from "../../src/test/fixtures";

test("dialog", async ({ page }) => {
  await matchRawElementSnapshot(
    page,
    html`
      <div role="dialog" aria-labelledby="title" aria-describedby="description">
        <h2 id="title">Dialog</h2>
        <p id="description">Description</p>
      </div>
    `,
  );
});

test("modal dialog", async ({ page }) => {
  await matchRawElementSnapshot(
    page,
    html`<div role="dialog" aria-modal="true">Modal Dialog</div>`,
  );
});

test("alert dialog", async ({ page }) => {
  await matchRawElementSnapshot(
    page,
    html`<div role="alertdialog">Alert Dialog</div>`,
  );
});

test("empty dialog", async ({ page }) => {
  await matchRawElementSnapshot(page, html`<div role="dialog"></div>`);
});

test("HTML dialog", async ({ page }) => {
  await matchRawElementSnapshot(
    page,
    html`
      <dialog open aria-labelledby="title" aria-describedby="description">
        <h2 id="title">Dialog</h2>
        <p id="description">Description</p>
      </dialog>
    `,
  );
});

test("closed HTML dialog", async ({ page }) => {
  await matchEmptyRawElementSnapshot(
    page,
    html`<dialog>Closed Dialog</dialog>`,
  );
});

test("HTML dialog opened as modal", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`<dialog>Modal Dialog</dialog>`,
  );

  await page.locator("dialog").evaluate((dialog: HTMLDialogElement) => {
    dialog.showModal();
  });

  await expect(rawSnapshot(bodyLocator)).toMatchJsonFile();
});

test("HTML dialog opened as non-modal", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`<dialog>Non-Modal Dialog</dialog>`,
  );

  await page.locator("dialog").evaluate((dialog: HTMLDialogElement) => {
    dialog.show();
  });

  await expect(rawSnapshot(bodyLocator)).toMatchJsonFile();
});
