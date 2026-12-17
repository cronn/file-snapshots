import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { compactDescriptionList } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import {
  expect,
  matchSemanticSnapshot,
  semanticSnapshotOfContent,
} from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  transformers: { descriptionlist: compactDescriptionList },
};

async function matchCompactDescriptionListSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("serializes terms and definitions as object", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt>Status</dt>
        <dd>Processing</dd>
        <dt>Ordered</dt>
        <dd>2026-12-01</dd>
      </dl>
    `,
  );
});

test("serializes multiple definitions as array", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt>Color</dt>
        <dd>Red</dd>
        <dd>Blue</dd>
      </dl>
    `,
  );
});

test("serializes definitions with elements", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <div>
          <dt>Invoice</dt>
          <dd><a href="/invoice">Download</a></dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd>Jane <a href="mailto:jane@example.com">Mail</a></dd>
        </div>
        <div>
          <dt>Notes</dt>
          <dd></dd>
        </div>
      </dl>
    `,
  );
});

test("falls back for definition before term", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dd>Orphan definition</dd>
        <dt>Color</dt>
        <dd>Red</dd>
      </dl>
    `,
  );
});

test("suffixes duplicate terms", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt>Color</dt>
        <dd>Red</dd>
        <dt>Size</dt>
        <dd>M</dd>
        <dt>Color</dt>
        <dd>Blue</dd>
        <dd>Green</dd>
      </dl>
    `,
  );
});

test("falls back for term ending with reserved suffix", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt>Issue #42</dt>
        <dd>Open</dd>
      </dl>
    `,
  );
});

test("falls back for term without definition", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt>Size</dt>
        <dt>Weight</dt>
        <dd>2 kg</dd>
      </dl>
    `,
  );
});

test("falls back for empty term", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt></dt>
        <dd>Red</dd>
      </dl>
    `,
  );
});

test("falls back for term containing elements", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt><a href="/color">Color</a></dt>
        <dd>Red</dd>
      </dl>
    `,
  );
});

test("falls back for other children", async ({ page }) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt>Color</dt>
        <dd>Red</dd>
        <p>Note</p>
      </dl>
    `,
  );
});

const DISTINGUISHABLE_PAIRS: Array<
  [title: string, first: string, second: string]
> = [
  [
    "term with multiple definitions and duplicate terms",
    html`<dl>
      <dt>Color</dt>
      <dd>Red</dd>
      <dd>Blue</dd>
    </dl>`,
    html`<dl>
      <dt>Color</dt>
      <dd>Red</dd>
      <dt>Color</dt>
      <dd>Blue</dd>
    </dl>`,
  ],
  [
    "multiple definitions and definition with multiple children",
    html`<dl>
      <dt>Color</dt>
      <dd>Red</dd>
      <dd><a href="/">Blue</a></dd>
    </dl>`,
    html`<dl>
      <dt>Color</dt>
      <dd>Red <a href="/">Blue</a></dd>
    </dl>`,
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

test("uses term matching object prototype property as key", async ({
  page,
}) => {
  await matchCompactDescriptionListSnapshot(
    page,
    html`
      <dl>
        <dt>__proto__</dt>
        <dd>Prototype</dd>
        <dt>constructor</dt>
        <dd>Constructor</dd>
      </dl>
    `,
  );
});
