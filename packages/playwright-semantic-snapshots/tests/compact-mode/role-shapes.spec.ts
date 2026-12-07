import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { matchCompactSemanticSnapshot } from "../../src/test/fixtures";

test.describe("list", () => {
  test("serializes list items as array", async ({ page }) => {
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
      page,
      html`
        <ol>
          <li>Order placed</li>
        </ol>
      `,
    );
  });

  test("serializes list items with elements", async ({ page }) => {
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
      page,
      html`
        <ul aria-label="Fruits">
          <li>Apple</li>
        </ul>
      `,
    );
  });

  test("falls back for empty list", async ({ page }) => {
    await matchCompactSemanticSnapshot(page, html`<ul></ul>`);
  });
});

test.describe("table", () => {
  test("serializes rows as objects keyed by column header", async ({
    page,
  }) => {
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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

  test("falls back for table with duplicate column headers", async ({
    page,
  }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <table>
          <tr>
            <th>Price</th>
            <th>Price</th>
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
});

test.describe("description list", () => {
  test("serializes terms and definitions as object", async ({ page }) => {
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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

  test("falls back for duplicate terms", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <dl>
          <dt>Color</dt>
          <dd>Red</dd>
          <dt>Color</dt>
          <dd>Blue</dd>
        </dl>
      `,
    );
  });

  test("falls back for term without definition", async ({ page }) => {
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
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
});
