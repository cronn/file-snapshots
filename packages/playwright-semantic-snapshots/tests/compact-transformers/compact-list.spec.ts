import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { compactList } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import {
  expect,
  matchSemanticSnapshot,
  semanticSnapshotOfContent,
} from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  transformers: { list: compactList },
};

async function matchCompactListSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("serializes list items as array", async ({ page }) => {
  await matchCompactListSnapshot(
    page,
    html`
      <ul>
        <li>Order placed</li>
        <li>Payment confirmed</li>
      </ul>
    `,
  );
});

test("serializes single list item as array", async ({ page }) => {
  await matchCompactListSnapshot(
    page,
    html`
      <ol>
        <li>Order placed</li>
      </ol>
    `,
  );
});

test("serializes list items with elements", async ({ page }) => {
  await matchCompactListSnapshot(
    page,
    html`
      <nav aria-label="Main">
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/orders" aria-current="page">Orders</a></li>
          <li></li>
        </ul>
      </nav>
    `,
  );
});

test("keeps role of list items with multiple children", async ({ page }) => {
  await matchCompactListSnapshot(
    page,
    html`
      <ul>
        <li>
          Fruits
          <ul>
            <li>Apple</li>
            <li>Pear</li>
          </ul>
        </li>
      </ul>
    `,
  );
});

test("falls back for list with other children than list items", async ({
  page,
}) => {
  await matchCompactListSnapshot(
    page,
    html`
      <ul>
        <li>Apple</li>
        <div>Peach</div>
        <li>Pear</li>
      </ul>
    `,
  );
});

test("falls back for named list", async ({ page }) => {
  await matchCompactListSnapshot(
    page,
    html`
      <ul aria-label="Fruits">
        <li>Apple</li>
      </ul>
    `,
  );
});

test("falls back for empty list", async ({ page }) => {
  await matchCompactListSnapshot(page, html`<ul></ul>`);
});

const DISTINGUISHABLE_PAIRS: Array<
  [title: string, first: string, second: string]
> = [
  [
    "list item and other element in list",
    html`<ul>
      <li>Apple</li>
      <li>Peach</li>
    </ul>`,
    html`<ul>
      <li>Apple</li>
      <div>Peach</div>
    </ul>`,
  ],
  [
    "link and text resembling a link",
    html`<ul>
      <li><a href="/">Home</a></li>
    </ul>`,
    html`<ul>
      <li>{"link": "Home"}</li>
    </ul>`,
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

test("escapes text resembling format syntax", async ({ page }) => {
  await matchCompactListSnapshot(
    page,
    html`
      <ul>
        <li>heading "Fake" [level=1]</li>
        <li>- item: value</li>
        <li>true</li>
        <li>null</li>
        <li>007</li>
        <li>Say "hi" # not a comment</li>
      </ul>
    `,
  );
});
