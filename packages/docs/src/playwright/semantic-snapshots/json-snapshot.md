# JSON Snapshot

The `toMatchSemanticSnapshotFile` matcher provides a general-purpose snapshot covering the semantic structure of the target element. It includes all supported roles and attributes, providing a high test coverage. The format is optimized to be human-readable, but large and complex HTML structures will result in complex snapshots as well.

```ts
import { defineSemanticSnapshotMatchers } from "@cronn/playwright-semantic-snapshots";

const expect = defineSemanticSnapshotMatchers();

test("matches semantic snapshot", async ({ page }) => {
  await page.setContent(`
    <main>
      <h1>List</h1>
      <ul>
        <li>Apple</li>
        <li>Peach</li>
      </ul>
    </main>
  `);

  await expect(page.getByRole("main")).toMatchSemanticSnapshotFile();
});
```

**Output:**

```json [matches_semantic_snapshot.json]
{
  "main": [
    {
      "heading": "List",
      "level": 1
    },
    {
      "list": [
        {
          "listitem": "Apple"
        },
        {
          "listitem": "Peach"
        }
      ]
    }
  ]
}
```

To improve the specificity of certain tests, `toMatchSemanticSnapshotFile` can be called on certain areas of the page only:

```ts
test("matches navigation snapshot", async ({ page }) => {
  await expect(page.getByRole("navigation")).toMatchSemanticSnapshotFile({
    name: "navigation",
  });
});
```

## Snapshot Options

Snapshot options can be passed when calling the snapshot function:

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  name: "headings",
  filter: (element) => element.role === "heading",
});
```

| Option               | Default Value                 | Description                                                                                                                                                                                                                   |
| -------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `filter`             | `() => true`                  | Include only elements in the snapshot for which the specified filter returns `true`.                                                                                                                                          |
| `recurseFilter`      | `false`                       | Recursively apply specified filter to children of filtered elements. By default, recursion ends when the filter returns `true` for an element. Should be `true` for filters intended to remove specific elements recursively. |
| `reducers`           | `[]`                          | Reduce snapshots before they are transformed, e.g. to remove or unwrap elements. See [Reducers](#reducers).                                                                                                                   |
| `transformers`       | see below                     | Replace the default transformation for specific roles. See [Role-based Transformers](#role-based-transformers).                                                                                                               |
| `defaultTransformer` | `semanticSnapshotTransformer` | Replace the default transformation for all roles. See [Default Transformer](#default-transformer).                                                                                                                            |

To create a compact snapshot focusing on the content visible to a user, create the options with [`compactMode`](#compact-mode).

## Compact Mode

By default, a semantic snapshot covers all supported roles and attributes. This is ideal for smoke tests, but recurring snapshots in a test sequence (e.g. after each step of filling a form) become long and repeat details which are not relevant for the purpose of the test. The compact mode focuses on the content and state visible to a user:

```ts
import { compactMode } from "@cronn/playwright-semantic-snapshots";

await expect(page.getByRole("form")).toMatchSemanticSnapshotFile(compactMode());
```

Implementation details like heading levels or link URLs stay covered by full snapshots, e.g. in a separate smoke test.

**Example:**

```html
<form aria-label="Shipping address">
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
    </select>
  </label>
  <fieldset>
    <legend>Delivery</legend>
    <label><input type="radio" name="delivery" checked /> Standard</label>
    <label><input type="radio" name="delivery" /> Express</label>
  </fieldset>
  <hr />
  <button type="submit" disabled>Save address</button>
</form>
```

::: code-group

```json [Compact snapshot]
{
  "form": "Shipping address",
  "children": [
    {
      "label": "Email"
    },
    {
      "textbox": "Email",
      "value": "jane@example",
      "description": "Enter a valid email address",
      "required": true,
      "invalid": true
    },
    "Enter a valid email address",
    {
      "label": [
        "Country",
        {
          "combobox": "Country",
          "value": "France"
        }
      ]
    },
    {
      "group": "Delivery",
      "children": [
        {
          "label": "Delivery"
        },
        {
          "label": [
            {
              "radio": "Standard",
              "checked": true
            },
            "Standard"
          ]
        },
        {
          "label": [
            {
              "radio": "Express"
            },
            "Express"
          ]
        }
      ]
    },
    {
      "button": "Save address",
      "disabled": true
    }
  ]
}
```

```json [Full snapshot]
{
  "form": "Shipping address",
  "children": [
    {
      "label": "Email"
    },
    {
      "textbox": "Email",
      "value": "jane@example",
      "description": "Enter a valid email address",
      "required": true,
      "invalid": true
    },
    {
      "paragraph": "Enter a valid email address"
    },
    {
      "label": [
        "Country",
        {
          "combobox": "Country",
          "value": "France",
          "children": [
            {
              "option": "Germany"
            },
            {
              "option": "France",
              "selected": true
            }
          ]
        }
      ]
    },
    {
      "group": "Delivery",
      "children": [
        {
          "label": "Delivery"
        },
        {
          "label": [
            {
              "radio": "Standard",
              "checked": true
            },
            "Standard"
          ]
        },
        {
          "label": [
            {
              "radio": "Express"
            },
            "Express"
          ]
        }
      ]
    },
    {
      "separator": ""
    },
    {
      "button": "Save address",
      "disabled": true
    }
  ]
}
```

:::

### Composition

`compactMode()` creates [snapshot options](#snapshot-options) which combine the [compact reducers](#compact-reducers) with the [compact transformers](#compact-transformers):

- **Reducers:** `omitAttributes(["extended"])`, `removeObsoletePlaceholders`, `removeCollapsedOptions`, `removeEmptySeparators`, `removeEmptyStatusRegions`, `unwrapRowgroups`, `mergeInlineFormatting` and `unwrapTextParagraphs`
- **Transformers:** `compactList` for `list`, `compactTable` for `table` and `grid`, and `compactDescriptionList` for `descriptionlist`

Labels, legends, headings and descriptions are kept, even when their text equals the name of another element. Text alone does not prove that an element names or describes another element, e.g. a label may reference a different control. They may be reduced in a future version, once snapshots record which elements name or describe an element.

### Combining with Other Options

Further options are passed to `compactMode`. The specified `reducers` are applied after the compact reducers, and the specified `transformers` take precedence over the compact transformers for the same roles. All other options are passed through:

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile(
  compactMode({
    name: "order",
    filter: excludeRole("navigation"),
    reducers: [unwrapNodes(includeRole("group"))],
    transformers: { list: (snapshot) => getTextContent(snapshot.children) },
  }),
);
```

> [!NOTE]
> Spreading the result (`{ ...compactMode(), reducers }`) replaces the compact reducers instead of extending them. Pass the options to `compactMode` instead.

To compose a different set of reducers and transformers, use the building blocks individually.

## Role-based Transformers

The default transformation can be replaced per role with `transformers`. A transformer is applied **after** the `filter`, but **before** the default serialization, so it always receives the children that survived the filter. It may return any JSON-serializable value, which is written to the snapshot verbatim. To replace the transformation of all roles at once, use [`defaultTransformer`](#default-transformer) instead.

> [!NOTE]
> Transformers operate on element snapshots and are keyed by role. They are unrelated to the value-masking [normalizers](/general/normalizers) of `@cronn/lib-file-snapshots`, which are also available on `toMatchSemanticSnapshotFile` as the `normalizers` option and applied to the resulting JSON.

```ts
import { getTextContent } from "@cronn/playwright-semantic-snapshots";

test("transforms list items", async ({ page }) => {
  await page.setContent(`
    <ul>
      <li>Apple</h1>
      <li>Pear</p>
    </main>
  `);

  await expect(page.getByRole("list")).toMatchSemanticSnapshotFile({
    transformers: {
      listitem: (snapshot) => getTextContent(snapshot.children),
    },
  });
});
```

**Output:**

```json [transforms_list_items.json]
{
  "list": ["Apple", "Pear"]
}
```

### Transforming children

The `transform` function of the context parameter transforms descendants of the passed snapshot, applying the transformers registered for their roles. Any other snapshot, e.g. the passed snapshot itself or a modified copy of it, receives the default transformation, so this can never recurse infinitely.

```ts
await expect(page.getByRole("list")).toMatchSemanticSnapshotFile({
  transformers: {
    list: (snapshot, { transform }) => ({
      items: snapshot.children.map((child) => transform(child)),
    }),
  },
});
```

### Compact Transformers

The transformers `compactList`, `compactTable` and `compactDescriptionList` serialize lists, tables and description lists of regular structure as arrays and objects:

```ts
import {
  compactDescriptionList,
  compactList,
  compactTable,
} from "@cronn/playwright-semantic-snapshots";

await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  transformers: {
    list: compactList,
    table: compactTable,
    grid: compactTable,
    descriptionlist: compactDescriptionList,
  },
});
```

::: code-group

```html [List]
<ul>
  <li>Order placed</li>
  <li>Payment confirmed</li>
</ul>
```

```html [Table]
<table>
  <thead>
    <tr>
      <th aria-sort="ascending">Product</th>
      <th>Qty</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Laptop</td>
      <td>1</td>
    </tr>
    <tr>
      <td>Mouse</td>
      <td>2</td>
    </tr>
  </tbody>
</table>
```

```html [Description List]
<dl>
  <dt>Status</dt>
  <dd>Processing</dd>
  <dt>Color</dt>
  <dd>Red</dd>
  <dd>Blue</dd>
</dl>
```

:::

::: code-group

```json [List]
{
  "list": ["Order placed", "Payment confirmed"]
}
```

```json [Table]
{
  "table": [
    {
      "Product": "Laptop",
      "Qty": "1"
    },
    {
      "Product": "Mouse",
      "Qty": "2"
    }
  ],
  "sort": {
    "Product": "ascending"
  }
}
```

```json [Description List]
{
  "descriptionlist": {
    "Status": "Processing",
    "Color": ["Red", "Blue"]
  }
}
```

:::

A list is always serialized as an array, even when it contains a single item. List items, cells and definitions containing elements keep these elements, e.g. `{ "link": "Home" }`. List items and definitions with multiple children keep their role (e.g. `{ "listitem": ["Fruits", { "list": ["Apple", "Pear"] }] }`), so that arrays are never nested. Rows of unnamed rowgroups (`<thead>`, `<tbody>`, `<tfoot>`) are treated like rows of the table. A named table keeps its name, and its rows become its `children`. Repeated column headers and terms are suffixed with their occurrence, e.g. `"Price"`, `"Price #2"`, `"Price #3"`, so that values never override each other.

Whenever the structure is irregular, the element falls back to the explicit serialization of each element, so that the deviation remains visible:

| Shape            | Falls back when                                                                                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List             | The list is empty or named, or contains other children than list items.                                                                                                                                                                                                               |
| Table            | The first row does not consist of text-only column headers, column headers are empty or end with a suffix like ` #2`, a row has a different number of cells, cells span multiple columns or rows, a body row contains column headers, a rowgroup is named, or there are no body rows. |
| Description list | The list is empty or named, a definition precedes the first term, a term contains elements, is empty or ends with a suffix like ` #2`, a term has no definition, or the list contains other children.                                                                                 |

```json [List with an element which is not a list item]
{
  "list": [
    {
      "listitem": "Apple"
    },
    "Peach",
    {
      "listitem": "Pear"
    }
  ]
}
```

> [!WARNING]
> The compact transformers are experimental and may change in minor versions.

## Reducers

Reducers remove, replace, unwrap or merge elements before they are transformed. A reducer receives the children of an element, or the top-level snapshots, and returns the reduced children:

```ts
import {
  includeRole,
  removeNodes,
  unwrapNodes,
} from "@cronn/playwright-semantic-snapshots";

await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  reducers: [
    removeNodes(includeRole("navigation")),
    unwrapNodes(includeRole("group")),
  ],
});
```

Reducers are applied bottom-up, so the children passed to a reducer have already been reduced. Multiple reducers are applied in the specified order. They are applied after the `filter`, but before `transformers` and the `defaultTransformer`, so transformers receive the reduced snapshots.

| Factory                  | Description                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------- |
| `removeNodes(predicate)` | Removes elements matching a [filter predicate](#snapshot-options), with their content. |
| `unwrapNodes(predicate)` | Replaces elements matching a filter predicate by their children.                       |

A custom reducer is a function receiving the snapshots and their parent element, which is `undefined` for the top-level snapshots:

```ts
import type { SnapshotReducer } from "@cronn/playwright-semantic-snapshots";

const removeEmptyParagraphs: SnapshotReducer = (snapshots) =>
  snapshots.filter(
    (snapshot) => snapshot.role !== "paragraph" || snapshot.children.length > 0,
  );
```

### Compact Reducers

The following reducers remove details which are not visible to a user. Each reduction is based on the structure, roles or state in the snapshot, so that potential errors in the markup remain visible:

| Reducer                      | Reduction                                                                                                                 | Kept when                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `removeEmptySeparators`      | Separators are removed.                                                                                                   | The separator is named or has content.                         |
| `removeEmptyStatusRegions`   | Status regions (e.g. `<div role="status">` or `<output>`) are removed.                                                    | The status region is named or has content.                     |
| `unwrapRowgroups`            | Rowgroups (`<thead>`, `<tbody>`, `<tfoot>`) are replaced by their rows.                                                   | The rowgroup is named.                                         |
| `removeCollapsedOptions`     | The options of a collapsed combobox (e.g. a `<select>`) are removed, its `value` is kept.                                 | The combobox is expanded or has no value.                      |
| `unwrapTextParagraphs`       | A paragraph containing only text is replaced by its text.                                                                 | The paragraph is named or contains elements.                   |
| `mergeInlineFormatting`      | Inline formatting (`strong`, `emphasis`, `code`, `mark`, `subscript`, `superscript`) is merged into the surrounding text. | The element is named, e.g. by `aria-label`, or has attributes. |
| `omitAttributes(kinds)`      | Attributes of the specified kinds are removed, e.g. `omitAttributes(["extended"])`.                                       | –                                                              |
| `removeObsoletePlaceholders` | The attribute `placeholder` is removed when the control has a value.                                                      | The control is empty.                                          |

```ts
import {
  mergeInlineFormatting,
  omitAttributes,
  removeEmptySeparators,
  unwrapTextParagraphs,
} from "@cronn/playwright-semantic-snapshots";

await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  reducers: [
    omitAttributes(["extended"]),
    removeEmptySeparators,
    mergeInlineFormatting,
    unwrapTextParagraphs,
  ],
});
```

`mergeInlineFormatting` must be applied before `unwrapTextParagraphs`, so that the text of separate paragraphs is never merged.

`ATTRIBUTE_KINDS` defines the kind of every attribute:

| Kind        | Attributes                                                                                                              |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| `state`     | `checked`, `current`, `disabled`, `expanded`, `invalid`, `pressed`, `readonly`, `required`, `selected`, `sort`, `value` |
| `content`   | `description`, `placeholder`                                                                                            |
| `structure` | `colSpan`, `rowSpan`                                                                                                    |
| `extended`  | `hasPopup`, `level`, `modal`, `multiselectable`, `url`                                                                  |

Attributes of kind `extended` describe semantics which are not directly perceived by a user, e.g. heading levels or link URLs.

> [!WARNING]
> Reducers and compact reducers are experimental and may change in minor versions.

## Default Transformer

While `transformers` replace the transformation of individual roles, `defaultTransformer` replaces it for **all** roles. It receives every snapshot for which no role-based transformer is registered, so role-based transformers always take precedence.

```ts
import { getTextContent } from "@cronn/playwright-semantic-snapshots";

test("applies default transformer", async ({ page }) => {
  await page.setContent(`
    <h1>Heading</h1>
    <p>Paragraph</p>
  `);

  await expect(page.locator("body")).toMatchSemanticSnapshotFile({
    defaultTransformer: (snapshot) => getTextContent([snapshot]),
  });
});
```

**Output:**

```json [applies_default_transformer.json]
["Heading", "Paragraph"]
```

The default transformer replaces the default transformation entirely, including the serialization of roles, names and attributes. Because the built-in transformation is no longer applied anywhere, a transformer that should cover nested structures has to recurse itself through the `transform` function of its context. Unlike in a role-based transformer, `transform` does not fall back to the built-in serialization: it re-enters the same transformation pipeline, applying role-based transformers first and the default transformer for everything else.

```ts
test("applies default transformer to descendants", async ({ page }) => {
  await page.setContent(`
    <ul>
      <li>
        Fruits
        <ul>
          <li>Apple</li>
          <li>Pear</li>
        </ul>
      </li>
    </ul>
  `);

  await expect(page.locator("body")).toMatchSemanticSnapshotFile({
    defaultTransformer: (snapshot, { transform }) => {
      if ("children" in snapshot && snapshot.children.length > 0) {
        return { [snapshot.role]: snapshot.children.map(transform) };
      }

      return { [snapshot.role]: snapshot.name };
    },
  });
});
```

**Output:**

```json [applies_default_transformer_to_descendants.json]
{
  "list": [
    {
      "listitem": [
        { "text": "Fruits" },
        {
          "list": [
            { "listitem": [{ "text": "Apple" }] },
            { "listitem": [{ "text": "Pear" }] }
          ]
        }
      ]
    }
  ]
}
```

> [!NOTE]
> The `transform` function passed to a role-based transformer delegates to the default transformer as well. A custom `defaultTransformer` therefore also changes the serialization of children delegated by role-based transformers.

## Snapshot Function

The `semanticSnapshot` function provides more flexibility than the `toMatchSemanticSnapshotFile` matcher, because it returns the snapshot result as a JavaScript object instead of directly writing it to a file. This makes it suitable for composing custom assertions:

```ts
import { defineFileSnapshotMatchers } from "@cronn/playwright-file-snapshots";
import { semanticSnapshot } from "@cronn/playwright-semantic-snapshots";

const expect = defineFileSnapshotMatchers();

test("combines semantic snapshot results", async ({ page }) => {
  await page.setContent(`
    <nav>Sidenav</nav>
    <main>Content</main>
  `);

  await expect({
    sidenav: await semanticSnapshot(page.getByRole("navigation")),
    content: await semanticSnapshot(page.getByRole("main")),
  }).toMatchJsonFile();
});
```
