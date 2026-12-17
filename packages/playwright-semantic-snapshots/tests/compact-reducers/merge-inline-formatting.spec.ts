import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { mergeInlineFormatting, unwrapTextParagraphs } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import {
  expect,
  matchSemanticSnapshot,
  semanticSnapshotOfContent,
} from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  reducers: [mergeInlineFormatting],
};

async function matchReducedSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("merges inline formatting into text", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <main>
        <p>
          Total: <strong>$42</strong> <em>incl.</em> <code>VAT</code>
          <mark>now</mark> H<sub>2</sub>O m<sup>2</sup>
        </p>
      </main>
    `,
  );
});

test("does not merge text of separate blocks", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`
      <div>First</div>
      <p>Second</p>
      <div>Third</div>
    `,
  );
});

test("keeps named inline formatting", async ({ page }) => {
  await matchReducedSnapshot(
    page,
    html`<p>Price: <mark aria-label="Discounted price">$42</mark></p>`,
  );
});

test("keeps text of paragraphs apart when applied before unwrapTextParagraphs", async ({
  page,
}) => {
  await matchSemanticSnapshot(
    page,
    html`
      <div>
        <p>Total</p>
        <strong>$42</strong>
        <p>incl. VAT</p>
      </div>
    `,
    { reducers: [mergeInlineFormatting, unwrapTextParagraphs] },
  );
});

const DISTINGUISHABLE_PAIRS: Array<
  [title: string, first: string, second: string]
> = [
  [
    "separate paragraphs and single paragraph",
    html`<p>First</p>
      <p>Second</p>`,
    html`<p>First Second</p>`,
  ],
];

for (const [title, first, second] of DISTINGUISHABLE_PAIRS) {
  test(`distinguishes ${title} when applied before unwrapTextParagraphs`, async ({
    page,
  }) => {
    const options: SemanticSnapshotOptions = {
      reducers: [mergeInlineFormatting, unwrapTextParagraphs],
    };
    const firstSnapshot = await semanticSnapshotOfContent(page, first, options);
    const secondSnapshot = await semanticSnapshotOfContent(
      page,
      second,
      options,
    );

    expect(firstSnapshot).not.toEqual(secondSnapshot);
  });
}
