import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { compactTable } from "../../src";
import type { SemanticSnapshotOptions } from "../../src/playwright/snapshot";
import {
  expect,
  matchSemanticSnapshot,
  semanticSnapshotOfContent,
} from "../../src/test/fixtures";

const OPTIONS: SemanticSnapshotOptions = {
  transformers: { table: compactTable, grid: compactTable },
};

async function matchCompactTableSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  await matchSemanticSnapshot(page, content, OPTIONS);
}

test("serializes rows as objects keyed by column header", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <thead>
          <tr>
            <th scope="col" aria-sort="ascending">Product</th>
            <th scope="col">Qty</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Laptop</td>
            <td>1</td>
            <td>$999.00</td>
          </tr>
          <tr>
            <td>Mouse</td>
            <td>2</td>
            <td>$50.00</td>
          </tr>
        </tbody>
      </table>
    `,
  );
});

test("serializes named table", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table aria-label="Items">
        <tr>
          <th>Product</th>
        </tr>
        <tr>
          <td>Laptop</td>
        </tr>
      </table>
    `,
  );
});

test("serializes cells with elements and empty cells", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Product</th>
          <th>Details</th>
          <th>Notes</th>
        </tr>
        <tr>
          <th scope="row">Laptop</th>
          <td><a href="/laptop">Details</a></td>
          <td></td>
        </tr>
      </table>
    `,
  );
});

test("serializes grid", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <div role="grid">
        <div role="row">
          <div role="columnheader">Name</div>
        </div>
        <div role="row">
          <div role="gridcell">Jane</div>
        </div>
      </div>
    `,
  );
});

test("falls back for table without header row", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <td>Product</td>
        </tr>
        <tr>
          <td>Laptop</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for table without body rows", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Product</th>
        </tr>
      </table>
    `,
  );
});

test("suffixes duplicate column headers", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Price</th>
          <th aria-sort="ascending">Price</th>
          <th>Price</th>
        </tr>
        <tr>
          <td>$1</td>
          <td>$2</td>
          <td>$3</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for column header ending with reserved suffix", async ({
  page,
}) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Price</th>
          <th>Price #2</th>
        </tr>
        <tr>
          <td>$1</td>
          <td>$2</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for table with empty column header", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th scope="col"></th>
          <th scope="col">Price</th>
        </tr>
        <tr>
          <th scope="row">Laptop</th>
          <td>$999.00</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for table with spanning cells", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Product</th>
          <th>Price</th>
        </tr>
        <tr>
          <td colspan="2">Laptop</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for table with ragged rows", async ({ page }) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Product</th>
          <th>Price</th>
        </tr>
        <tr>
          <td>Laptop</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for table with column header containing elements", async ({
  page,
}) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th><button>Product</button></th>
        </tr>
        <tr>
          <td>Laptop</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for table with cell named differently than its content", async ({
  page,
}) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Product</th>
        </tr>
        <tr>
          <td aria-label="Notebook">Laptop</td>
        </tr>
      </table>
    `,
  );
});

test("falls back for table with column header in body row", async ({
  page,
}) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>Product</th>
        </tr>
        <tr>
          <th scope="col">Laptop</th>
        </tr>
      </table>
    `,
  );
});

const DISTINGUISHABLE_PAIRS: Array<
  [title: string, first: string, second: string]
> = [
  [
    "duplicate column headers and column header resembling the suffix",
    html`<table>
      <tr>
        <th>Price</th>
        <th>Price</th>
      </tr>
      <tr>
        <td>$1</td>
        <td>$2</td>
      </tr>
    </table>`,
    html`<table>
      <tr>
        <th>Price</th>
        <th>Price #2</th>
      </tr>
      <tr>
        <td>$1</td>
        <td>$2</td>
      </tr>
    </table>`,
  ],
  [
    "header row and first body row",
    html`<table>
      <tr>
        <th>A</th>
      </tr>
      <tr>
        <td>B</td>
      </tr>
      <tr>
        <td>C</td>
      </tr>
    </table>`,
    html`<table>
      <tr>
        <td>A</td>
      </tr>
      <tr>
        <td>B</td>
      </tr>
      <tr>
        <td>C</td>
      </tr>
    </table>`,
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

test("uses column header matching object prototype property as key", async ({
  page,
}) => {
  await matchCompactTableSnapshot(
    page,
    html`
      <table>
        <tr>
          <th>__proto__</th>
          <th>constructor</th>
        </tr>
        <tr>
          <td>Prototype</td>
          <td>Constructor</td>
        </tr>
      </table>
    `,
  );
});
