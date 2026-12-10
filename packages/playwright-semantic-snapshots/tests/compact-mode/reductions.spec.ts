import test from "@playwright/test";

import { html } from "@cronn/test-utils/playwright";

import { matchCompactSemanticSnapshot } from "../../src/test/fixtures";

test.describe("labels", () => {
  test("removes label referencing a sibling control", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <label for="name">Full name</label>
        <input id="name" value="Jane Doe" />
      `,
    );
  });

  test("unwraps label wrapping a control", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <label><input type="checkbox" checked /> Gift wrap</label>
        <label
          >Country
          <select>
            <option>Germany</option>
          </select></label
        >
      `,
    );
  });

  test("keeps label text which is not part of the control's name", async ({
    page,
  }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`<label
        ><input type="checkbox" aria-label="Gift" /> Gift wrap</label
      >`,
    );
  });

  test("keeps elements within a label wrapping a control", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <label>
          <input type="checkbox" />
          I accept the <a href="/terms">terms</a>
        </label>
      `,
    );
  });

  test("keeps label wrapping multiple controls", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`<label>Range <input value="1" /> <input value="2" /></label>`,
    );
  });

  test("keeps label which does not reference a control", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <label for="missing">Email</label>
        <input type="email" />
      `,
    );
  });

  test("removes legend repeating the name of its group", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <fieldset>
          <legend>Delivery</legend>
          <label><input type="radio" name="delivery" checked /> Standard</label>
          <label><input type="radio" name="delivery" /> Express</label>
        </fieldset>
      `,
    );
  });

  test("keeps legend of a group named differently", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <fieldset aria-label="Shipping">
          <legend>Delivery</legend>
        </fieldset>
      `,
    );
  });
});

test.describe("regions", () => {
  test("unwraps region named by its first heading", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <section aria-labelledby="items">
          <h2 id="items">Items</h2>
          <p>No items</p>
        </section>
      `,
    );
  });

  test("keeps region named differently than its first heading", async ({
    page,
  }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <section aria-label="Cart">
          <h2>Items</h2>
          <p>No items</p>
        </section>
      `,
    );
  });
});

test.describe("descriptions", () => {
  test("removes description repeating the text of a sibling", async ({
    page,
  }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <label for="email">Email</label>
        <input
          id="email"
          value="jane@example"
          aria-invalid="true"
          aria-describedby="email-error"
        />
        <p id="email-error">Enter a valid email address</p>
      `,
    );
  });

  test("keeps description which is not visible as sibling text", async ({
    page,
  }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <label for="password">Password</label>
        <input id="password" type="password" aria-describedby="hint" />
        <span id="hint" hidden>At least 12 characters</span>
      `,
    );
  });
});

test.describe("structural elements", () => {
  test("removes empty separators", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <p>Before</p>
        <hr />
        <p>After</p>
      `,
    );
  });

  test("keeps separators with content", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`<div role="separator">or</div>`,
    );
  });

  test("unwraps rowgroups", async ({ page }) => {
    await matchCompactSemanticSnapshot(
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
});

test.describe("select", () => {
  test("removes options of a collapsed select", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <label>
          Country
          <select>
            <option>Germany</option>
            <optgroup label="Other">
              <option selected>France</option>
            </optgroup>
          </select>
        </label>
      `,
    );
  });

  test("keeps options of an expanded combobox", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <div role="combobox" aria-label="Country" aria-expanded="true">
          <div role="option" aria-selected="true">France</div>
        </div>
      `,
    );
  });

  test("keeps options of a select without value", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <select aria-label="Country">
          <option disabled>Germany</option>
        </select>
      `,
    );
  });

  test("keeps options of a listbox", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <select aria-label="Fruits" multiple>
          <option selected>Apple</option>
          <option>Pear</option>
        </select>
      `,
    );
  });
});

test.describe("text", () => {
  test("collapses text-only paragraphs", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <p>First</p>
        <p>Second</p>
      `,
    );
  });

  test("keeps paragraphs with elements", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`<p>Read the <a href="/terms">terms</a></p>`,
    );
  });

  test("merges inline formatting into text", async ({ page }) => {
    await matchCompactSemanticSnapshot(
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
    await matchCompactSemanticSnapshot(
      page,
      html`
        <div>First</div>
        <p>Second</p>
        <div>Third</div>
      `,
    );
  });

  test("does not merge inline formatting with text of a paragraph", async ({
    page,
  }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <div>
          <p>Total</p>
          <strong>$42</strong>
          <p>incl. VAT</p>
        </div>
      `,
    );
  });

  test("keeps named inline formatting", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`<p>Price: <mark aria-label="Discounted price">$42</mark></p>`,
    );
  });
});

test.describe("attributes", () => {
  test("removes extended attributes", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <h1>Heading</h1>
        <a href="/orders" aria-current="page">Orders</a>
        <select aria-label="Fruits" multiple>
          <option>Apple</option>
        </select>
        <div role="dialog" aria-modal="true" aria-label="Dialog">Content</div>
      `,
    );
  });

  test("keeps placeholder of an empty control", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`<textarea aria-label="Notes" placeholder="Optional"></textarea>`,
    );
  });

  test("removes placeholder of a filled control", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`<input
        aria-label="Notes"
        placeholder="Optional"
        value="Ring twice"
      />`,
    );
  });

  test("keeps user-facing state", async ({ page }) => {
    await matchCompactSemanticSnapshot(
      page,
      html`
        <input aria-label="Name" value="Jane" required aria-invalid="true" />
        <input aria-label="ID" value="42" readonly />
        <input type="checkbox" aria-label="Agree" checked disabled />
        <button aria-pressed="true">Bold</button>
        <button aria-expanded="false">Menu</button>
        <div role="tablist">
          <div role="tab" aria-selected="true">Tab</div>
        </div>
      `,
    );
  });
});
