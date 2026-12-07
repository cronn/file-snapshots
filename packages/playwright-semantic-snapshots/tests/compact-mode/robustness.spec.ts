import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import {
  compactSemanticSnapshot,
  expect,
  matchCompactSemanticSnapshot,
} from "../../src/test/fixtures";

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
  [
    "separate paragraphs and single paragraph",
    html`<p>First</p>
      <p>Second</p>`,
    html`<p>First Second</p>`,
  ],
  [
    "label referencing a control and label referencing nothing",
    html`<label for="u">User</label><input id="u" />`,
    html`<label for="missing">User</label><input id="u" />`,
  ],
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
  [
    "placeholder and value",
    html`<input aria-label="Notes" placeholder="Optional" />`,
    html`<input aria-label="Notes" value="Optional" />`,
  ],
  [
    "checkbox named by its label and checkbox named differently",
    html`<label><input type="checkbox" /> Gift wrap</label>`,
    html`<label><input type="checkbox" aria-label="Gift" /> Gift wrap</label>`,
  ],
];

for (const [title, first, second] of DISTINGUISHABLE_PAIRS) {
  test(`distinguishes ${title}`, async ({ page }) => {
    const firstSnapshot = await compactSemanticSnapshot(page, first);
    const secondSnapshot = await compactSemanticSnapshot(page, second);

    expect(firstSnapshot).not.toEqual(secondSnapshot);
  });
}

test("escapes text resembling format syntax", async ({ page }) => {
  await matchCompactSemanticSnapshot(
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
      <input aria-label='Key: "value"' value="a: b" />
    `,
  );
});

test("falls back for page text which cannot be used as object key", async ({
  page,
}) => {
  await matchCompactSemanticSnapshot(
    page,
    html`
      <dl>
        <dt>__proto__</dt>
        <dd>Prototype</dd>
        <dt>constructor</dt>
        <dd>Constructor</dd>
      </dl>
      <table>
        <tr>
          <th>__proto__</th>
        </tr>
        <tr>
          <td>Cell</td>
        </tr>
      </table>
    `,
  );
});

test("snapshots order page", async ({ page }) => {
  await matchCompactSemanticSnapshot(
    page,
    html`
      <header>
        <nav aria-label="Main">
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/orders" aria-current="page">Orders</a></li>
          </ul>
        </nav>
      </header>
      <main>
        <h1>Order #1042</h1>
        <section aria-labelledby="items">
          <h2 id="items">Items</h2>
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
        </section>
        <section aria-labelledby="summary">
          <h2 id="summary">Summary</h2>
          <dl>
            <dt>Status</dt>
            <dd>Processing</dd>
            <dt>Payment</dt>
            <dd>Visa •••• 4242</dd>
          </dl>
        </section>
        <section aria-labelledby="shipping">
          <h2 id="shipping">Shipping</h2>
          <form aria-label="Shipping address">
            <label for="name">Full name</label>
            <input id="name" value="Jane Doe" required />
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              value="jane@example"
              required
              aria-invalid="true"
              aria-describedby="email-error"
            />
            <p id="email-error">Enter a valid email address</p>
            <label>
              Country
              <select>
                <option>Germany</option>
                <option selected>France</option>
                <option>Spain</option>
              </select>
            </label>
            <fieldset>
              <legend>Delivery</legend>
              <label
                ><input type="radio" name="delivery" checked /> Standard</label
              >
              <label><input type="radio" name="delivery" /> Express</label>
            </fieldset>
            <label><input type="checkbox" /> Gift wrap</label>
            <label for="notes">Notes</label>
            <textarea id="notes" placeholder="Optional"></textarea>
            <hr />
            <button type="submit" disabled>Save address</button>
          </form>
        </section>
      </main>
    `,
  );
});
