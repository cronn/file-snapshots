import test from "@playwright/test";

import { html, setupSnapshotTest } from "@cronn/test-utils/playwright";

import { removeNodes, unwrapNodes } from "../../src/reducers/factories";
import { expect } from "../../src/test/fixtures";
import { excludeRole, includeRole } from "../../src/utils/predicates";

test("removes elements with their content", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`
      <main>
        <h1>Fruits</h1>
        <nav aria-label="Breadcrumbs">
          <a href="/">Home</a>
        </nav>
      </main>
    `,
  );

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    reducers: [removeNodes(includeRole("navigation"))],
  });
});

test("replaces elements by their children", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`
      <main>
        <div role="group" aria-label="Outer">
          <div role="group" aria-label="Inner">
            <button>Apple</button>
          </div>
        </div>
      </main>
    `,
  );

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    reducers: [unwrapNodes(includeRole("group"))],
  });
});

test("applies reducers in the specified order", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`
      <div role="group" aria-label="Basket">
        <button>Apple</button>
      </div>
    `,
  );

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    reducers: [
      unwrapNodes(includeRole("group")),
      removeNodes(includeRole("group")),
    ],
  });
});

test("applies reducers after the filter", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`
      <div role="group" aria-label="Basket">
        <button>Apple</button>
        <a href="/pear">Pear</a>
      </div>
    `,
  );

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    filter: excludeRole("link"),
    recurseFilter: true,
    reducers: [unwrapNodes(includeRole("group"))],
  });
});

test("applies transformers to reduced snapshots", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`
      <ul>
        <li><div role="group" aria-label="Apple">Apple</div></li>
        <li>Pear</li>
      </ul>
    `,
  );

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    reducers: [unwrapNodes(includeRole("group"))],
    transformers: {
      listitem: (snapshot) => snapshot.children.map((child) => child.role),
    },
  });
});
