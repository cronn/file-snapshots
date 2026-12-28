import type { Page } from "@playwright/test";
import test from "@playwright/test";

import { snapshotId } from "@cronn/playwright-file-snapshots";
import { html, setupSnapshotTest } from "@cronn/test-utils/playwright";

import { expect } from "../../src/test/fixtures";

const HEADER = snapshotId("layout/header", { global: true });
const FOOTER = snapshotId("layout/footer", { global: true });

function layoutPage(main: string): string {
  return html`
    <header>
      <a href="/">Shop</a>
      <nav>
        <ul>
          <li><a href="/products">Products</a></li>
          <li><a href="/cart">Cart (0)</a></li>
        </ul>
      </nav>
    </header>
    <main>${main}</main>
    <footer>
      <a href="/imprint">Imprint</a>
      <a href="/privacy">Privacy</a>
    </footer>
  `;
}

const SORTABLE_TABLE = html`
  <table>
    <tr>
      <th scope="col"><button>Name</button></th>
      <th scope="col">Price</th>
    </tr>
    <tr>
      <td>Pear</td>
      <td>2</td>
    </tr>
    <tr>
      <td>Apple</td>
      <td>1</td>
    </tr>
    <tr>
      <td>Cherry</td>
      <td>3</td>
    </tr>
  </table>
  <script>
    const table = document.querySelector("table");
    const initialRows = Array.from(table.rows).slice(1);
    function renderRows(rows) {
      rows.forEach((row) => table.tBodies[0].append(row));
    }
    document.querySelector("th button").addEventListener("click", () => {
      renderRows(
        [...initialRows].sort((a, b) =>
          a.cells[0].textContent.localeCompare(b.cells[0].textContent),
        ),
      );
    });
  </script>
`;

async function sortByName(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Name" }).click();
}

test.describe("include", () => {
  test("defines layout snapshots", async ({ page }) => {
    await setupSnapshotTest(page, layoutPage("<h1>Products</h1>"));

    await expect(page.getByRole("banner")).toMatchSemanticSnapshotFile(HEADER);
    await expect(page.getByRole("contentinfo")).toMatchSemanticSnapshotFile(
      FOOTER,
    );
  });

  test("replaces header and footer with placeholders", async ({ page }) => {
    const body = await setupSnapshotTest(
      page,
      layoutPage("<h1>Your cart is empty</h1>"),
    );

    await expect(body).toMatchSemanticSnapshotFile({
      includes: [HEADER, FOOTER],
    });
  });
});

test.describe("base", () => {
  test("stores sorted table as delta of initial table", async ({ page }) => {
    const INITIAL = snapshotId("initial");
    await setupSnapshotTest(page, SORTABLE_TABLE);
    const table = page.getByRole("table");

    await expect(table).toMatchMarkdownTableSnapshotFile(INITIAL);

    await sortByName(page);
    await expect(table).toMatchMarkdownTableSnapshotFile({
      name: "sorted",
      base: INITIAL,
    });
  });
});
