import test from "@playwright/test";

import { html, setupSnapshotTest } from "@cronn/test-utils/playwright";

import { excludeRole, getTextContent } from "../../src";
import { semanticSnapshot } from "../../src/playwright/snapshot";
import { expect } from "../../src/test/fixtures";

const CONTENT = html`
  <h1>Fruits</h1>
  <ul>
    <li>Apple</li>
    <li>Pear</li>
  </ul>
`;

test("does not change the snapshot by default", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(page, CONTENT);

  await expect(semanticSnapshot(bodyLocator)).resolves.toEqual(
    await semanticSnapshot(bodyLocator, { compact: false }),
  );
  await expect(bodyLocator).toMatchSemanticSnapshotFile();
});

test("applies filter before the reduction", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`
      <label for="name">Name</label>
      <input id="name" />
      <hr />
    `,
  );

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    compact: true,
    filter: excludeRole("textbox"),
  });
});

test("applies role-based transformers to reduced snapshots", async ({
  page,
}) => {
  const bodyLocator = await setupSnapshotTest(page, CONTENT);

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    compact: true,
    transformers: {
      heading: (snapshot) => `# ${snapshot.name}`,
      list: (snapshot, { transform }) => ({
        items: snapshot.children.map(transform),
      }),
    },
  });
});

test("applies default transformer to reduced snapshots", async ({ page }) => {
  const bodyLocator = await setupSnapshotTest(
    page,
    html`
      <p>First <strong>Second</strong></p>
      <hr />
      <p>Third</p>
    `,
  );

  await expect(bodyLocator).toMatchSemanticSnapshotFile({
    compact: true,
    defaultTransformer: (snapshot) => getTextContent([snapshot]),
  });
});
