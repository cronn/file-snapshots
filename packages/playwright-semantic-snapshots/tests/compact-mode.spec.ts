import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { compactMode, excludeRole, includeRole, unwrapNodes } from "../src";
import { matchSemanticSnapshot } from "../src/test/fixtures";

test("snapshots order page", async ({ page }) => {
  await matchSemanticSnapshot(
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
    compactMode(),
  );
});

test("combines compact mode with specified options", async ({ page }) => {
  await matchSemanticSnapshot(
    page,
    html`
      <h1>Fruits</h1>
      <hr />
      <div role="group" aria-label="Basket">
        <ul>
          <li>Apple</li>
          <li>Pear</li>
        </ul>
        <table>
          <tr>
            <th>Fruit</th>
            <th>Qty</th>
          </tr>
          <tr>
            <td>Apple</td>
            <td>1</td>
          </tr>
        </table>
      </div>
    `,
    compactMode({
      filter: excludeRole("heading"),
      recurseFilter: true,
      reducers: [unwrapNodes(includeRole("group"))],
      transformers: {
        list: (snapshot) => ({ items: snapshot.children.length }),
      },
    }),
  );
});
