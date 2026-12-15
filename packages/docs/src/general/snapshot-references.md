# Snapshot References

Large snapshots often repeat content which is already covered by other snapshots, e.g. the header and footer of every page, or a table which is snapshotted again after an interaction. Snapshot references keep such snapshots small and focused:

- `includes` replaces parts of a snapshot that equal another snapshot with a placeholder.
- `base` stores a snapshot as the difference to another snapshot.

Snapshot references are currently supported by [`@cronn/playwright-file-snapshots`](/playwright/) and [Semantic Snapshots](/playwright/semantic-snapshots/).

## Snapshot IDs

Every snapshot is identified by its file path relative to the validation directory, as resolved by its [File Path Resolver](/general/file-path-resolvers). Snapshots are referenced either by the value of the `name` option or by an ID created with `snapshotId`. Like the `name` option, a snapshot ID is stored depending on where it is created:

```ts [cart.spec.ts]
import { snapshotId } from "@cronn/playwright-file-snapshots";

// global, shared by all test files: __global__/layout/header.json
const HEADER = snapshotId("layout/header", { global: true });

// file, shared by the tests of cart.spec.ts: cart/empty_cart.json
const EMPTY_CART = snapshotId("empty cart");

test("adds item", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("banner")).toMatchSemanticSnapshotFile(HEADER);
  await expect(page).toMatchSemanticSnapshotFile(EMPTY_CART);

  // test, shared by the steps of the test: cart/adds_item/cart_with_item.json.diff
  const CART_WITH_ITEM = snapshotId("cart with item");

  await test.step("add item", async () => {
    await page.getByRole("button", { name: "Add item" }).click();
    await expect(page).toMatchSemanticSnapshotFile({
      ...CART_WITH_ITEM,
      base: EMPTY_CART,
    });
  });

  await test.step("increase quantity", async () => {
    await page.getByRole("button", { name: "Increase quantity" }).click();
    // step, referenced by name within the step: cart/adds_item/increase_quantity/two_items.json.diff
    await expect(page).toMatchSemanticSnapshotFile({
      name: "two items",
      base: CART_WITH_ITEM,
    });

    await page.getByRole("button", { name: "Increase quantity" }).click();
    await expect(page).toMatchSemanticSnapshotFile({
      name: "three items",
      base: "two items",
    });
  });
});
```

| Level  | Created with                                | File path                                      | Use case                                                   |
| ------ | ------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------- |
| global | `snapshotId` with option `global`           | `__global__/<name>`                            | Snapshots shared across test files, e.g. header and footer |
| file   | `snapshotId` outside of tests               | `<test file>/<name>`                           | Snapshots shared by the tests of a test file               |
| test   | `snapshotId` inside of tests                | `<test file>/<describe>/<test>/<name>`         | Snapshots shared by the steps of a test                    |
| step   | `name` option, referenced by name as string | `<test file>/<describe>/<test>/<steps>/<name>` | Snapshots referenced within the same step                  |

An ID created outside of tests is resolved in the test file of the matcher using it. To share a snapshot across test files, use the option `global`. A string reference is resolved like the `name` option at the position of the referencing matcher.

Segments of the name separated by `/` are stored as directories. `/` is the separator on every operating system, so IDs are the same on Windows, Linux and macOS. `\` is not a separator and is removed like other characters not allowed in file names.

A snapshot ID consists of the matcher options `name` and `resolveFilePath`, so it is passed as matcher options to define a snapshot. To set further options, spread the snapshot ID into the matcher options:

```ts
await expect(page.getByRole("banner")).toMatchSemanticSnapshotFile({
  ...HEADER,
  timeout: 10_000,
});
```

Export IDs as constants to reference snapshots across test files:

```ts [snapshot-ids.ts]
import { snapshotId } from "@cronn/playwright-file-snapshots";

export const HEADER = snapshotId("layout/header", { global: true });
export const FOOTER = snapshotId("layout/footer", { global: true });
```

## Includes

The `includes` option replaces every part of a snapshot that equals the validation file of an included snapshot with a placeholder. A part that deviates from the included snapshot is not replaced, so the assertion fails with a visible diff. The placeholder contains the file name of the included snapshot relative to the validation directory.

```ts [layout.spec.ts]
test("header", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("banner")).toMatchSemanticSnapshotFile(HEADER);
});
```

```ts [cart.spec.ts]
test("empty cart", async ({ page }) => {
  await page.goto("/cart");

  await expect(page).toMatchSemanticSnapshotFile({ includes: [HEADER] });
});
```

```json [cart/empty_cart.json]
[
  {
    "$include": "__global__/layout/header.json"
  },
  {
    "main": {
      "heading": "Your cart is empty",
      "level": 1
    }
  }
]
```

Shared snapshots can also be defined in a referencing test, see [Test Order](#test-order).

Includes can also be configured as default for all matchers:

```ts
export const expect = defineSemanticSnapshotMatchers({
  includes: [HEADER, FOOTER],
});
```

- Includes are only supported by JSON snapshots and ignored by other snapshots.
- Only complete values are replaced, not slices of arrays. Larger values are replaced before their children.
- Includes not found in a snapshot are ignored, e.g. for pages without footer.
- A snapshot does not include itself, so it can be defined with the same matchers.
- The validation file of an included snapshot must exist.
- When a snapshot does not match, the diff shows included snapshots instead of their placeholders, so only the deviating parts are highlighted.

## Base

The `base` option stores a snapshot as unified diff against the validation file of a base snapshot. The diff is stored in a file with additional extension `.diff`. This works for all types of snapshots.

```ts [table-sorting.spec.ts]
test("sorts table", async ({ page }) => {
  const INITIAL = snapshotId("initial");
  const table = page.getByRole("table");
  await expect(table).toMatchMarkdownTableSnapshotFile(INITIAL);

  await page.getByRole("button", { name: "Name" }).click();
  await expect(table).toMatchMarkdownTableSnapshotFile({
    name: "sorted",
    base: INITIAL,
  });

  await page.getByRole("button", { name: "Reset sorting" }).click();
  await expect(table).toMatchMarkdownTableSnapshotFile({
    name: "reset",
    base: INITIAL,
  });
});
```

```diff [table-sorting/sorts_table/sorted.md.diff]
--- table-sorting/sorts_table/initial.md
+++ table-sorting/sorts_table/sorted.md
@@ -1,5 +1,5 @@
 | Name   | Price |
 | ------ | ----- |
-| Pear   | 2     |
 | Apple  | 1     |
 | Cherry | 3     |
+| Pear   | 2     |
```

When a snapshot equals its base, the diff contains no changes:

```diff [table-sorting/sorts_table/reset.md.diff]
--- table-sorting/sorts_table/initial.md
+++ table-sorting/sorts_table/reset.md
```

- A base can be a delta snapshot itself.
- When the base changes outside of the changed lines and their context lines, the snapshot still matches, even if the lines have shifted. Line numbers in the validation file are updated in update mode.
- Includes are applied before the delta is created.
- When a snapshot does not match, the diff compares the complete snapshots instead of their deltas.

## Test Order

Only the matcher defining a snapshot writes it. Matchers referencing a snapshot via `includes` or `base` read its validation file, but never change it.

References within a test are resolved in execution order, so test-level and step-level snapshots always work, also when snapshots are created or updated.

File-level and global snapshots are shared across tests, so they depend on the test order:

- In regular runs, referencing tests read the committed validation files, so the order does not matter.
- When snapshots are created or updated, a referencing test reads the validation file as it is at that moment. If the defining test runs later or in parallel in another worker, the referencing test fails with a missing validation file or is compared against an outdated version.

::: warning
Prefer test-level snapshots when tests run in parallel. Use file-level and global snapshots only when the order of the defining and referencing tests is under control.
:::

### Defining shared snapshots in referencing tests

Define the shared snapshot at the beginning of each referencing test. In regular runs, this verifies the shared snapshot, in update mode it is written before it is referenced:

```ts [cart.spec.ts]
test("empty cart", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("banner")).toMatchSemanticSnapshotFile(HEADER);

  await expect(page).toMatchSemanticSnapshotFile({ includes: [HEADER] });
});
```

Several tests then write the same validation file. Disable parallelization when creating or updating these snapshots, e.g. with `--workers=1`. For file-level snapshots, it is sufficient to run the tests of the file in order, which is the default unless `fullyParallel` is enabled.

### Project dependencies

In Playwright, [project dependencies](https://playwright.dev/docs/test-projects#dependencies) run the tests defining shared snapshots before all other tests, so the other tests can still run in parallel:

```ts [playwright.config.ts]
export default defineConfig({
  projects: [
    { name: "shared-snapshots", testMatch: /layout\.spec\.ts/ },
    {
      name: "chromium",
      dependencies: ["shared-snapshots"],
      testIgnore: /layout\.spec\.ts/,
    },
  ],
});
```
