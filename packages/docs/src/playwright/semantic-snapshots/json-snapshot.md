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
| `transformers`       | see below                     | Replace the default transformation for specific roles. See [Role-based Transformers](#role-based-transformers).                                                                                                               |
| `defaultTransformer` | `semanticSnapshotTransformer` | Replace the default transformation for all roles. See [Default Transformer](#default-transformer).                                                                                                                            |
| `compact`            | `false`                       | Create a compact snapshot focusing on the visible content. See [Compact Mode](#compact-mode).                                                                                                                                 |

## Compact Mode

By default, a semantic snapshot covers all supported roles and attributes. This is ideal for smoke tests, but recurring snapshots in a test sequence (e.g. after each step of filling a form) become long and repeat details which are not relevant for the purpose of the test. The compact mode focuses on the content and state visible to a user:

```ts
await expect(page.getByRole("form")).toMatchSemanticSnapshotFile({
  compact: true,
});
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
      "textbox": "Email",
      "value": "jane@example",
      "required": true,
      "invalid": true
    },
    "Enter a valid email address",
    {
      "combobox": "Country",
      "value": "France"
    },
    {
      "group": "Delivery",
      "children": [
        {
          "radio": "Standard",
          "checked": true
        },
        {
          "radio": "Express"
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

### Reduced Elements and Attributes

The compact mode removes details which are redundant or not visible to a user. Each reduction only applies when it cannot hide a deviation, so that potential errors in the markup remain visible:

| Reduction                                                                                                                 | Kept when                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| A label wrapping a control is replaced by the control and its text which is not part of the name.                         | The label wraps more than one control.                                                             |
| A text-only label is removed when a sibling control has the same name.                                                    | No sibling control has the label text as name, e.g. when the label does not reference the control. |
| A legend is removed when its group has the same name.                                                                     | The group is named differently.                                                                    |
| A region is replaced by its children when its first heading has the same name.                                            | The region is named differently.                                                                   |
| The `description` of an element is removed when a sibling has the same text.                                              | The description is not visible as text of a sibling, e.g. when the referenced element is hidden.   |
| Separators are removed.                                                                                                   | The separator has content.                                                                         |
| Rowgroups (`<thead>`, `<tbody>`, `<tfoot>`) are replaced by their rows.                                                   | –                                                                                                  |
| The options of a collapsed combobox (e.g. a `<select>`) are removed, its `value` is kept.                                 | The combobox is expanded or has no value.                                                          |
| A paragraph containing only text is replaced by its text.                                                                 | The paragraph contains elements. Text of separate paragraphs is never merged.                      |
| Inline formatting (`strong`, `emphasis`, `code`, `mark`, `subscript`, `superscript`) is merged into the surrounding text. | The element is named, e.g. by `aria-label`.                                                        |
| The attributes `level`, `url`, `multiselectable` and `modal` are removed.                                                 | –                                                                                                  |
| The attribute `placeholder` is removed when the control has a value.                                                      | The control is empty.                                                                              |

All other attributes describing the state of an element (e.g. `value`, `checked`, `selected`, `pressed`, `expanded`, `disabled`, `readonly`, `required`, `invalid`, `current` or `sort`) are kept.

### Lists, Tables and Description Lists

Lists, tables and description lists of regular structure are serialized as arrays and objects:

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

A list is always serialized as an array, even when it contains a single item. List items, cells and definitions containing elements keep these elements, e.g. `{ "link": "Home" }`. List items and definitions with multiple children keep their role (e.g. `{ "listitem": ["Fruits", { "list": ["Apple", "Pear"] }] }`), so that arrays are never nested. A named table keeps its name, and its rows become its `children`.

Whenever the structure is irregular, the element falls back to the explicit serialization of each element, so that the deviation remains visible:

| Shape            | Falls back when                                                                                                                                                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List             | The list is empty or named, or contains other children than list items.                                                                                                                                                                       |
| Table            | The first row does not consist of text-only column headers, column headers are empty or duplicate, a row has a different number of cells, cells span multiple columns or rows, a body row contains column headers, or there are no body rows. |
| Description list | The list is empty or named, a definition precedes the first term, a term contains elements, is empty or duplicate, a term has no definition, or the list contains other children.                                                             |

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

### Combining with Other Options

The compact mode is applied after the `filter`, but before `transformers` and the `defaultTransformer`, so transformers receive the reduced snapshots. The compact shapes of lists, tables and description lists are created for the whole element: to customize them, register a transformer for the roles `list`, `table`, `grid` or `descriptionlist`.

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

The `transform` function of the context parameter applies the default transformation to snapshots the transformer does not handle itself. Transformers registered for descendant roles are still applied, while the transformer of the passed snapshot is skipped, so this can never recurse infinitely.

```ts
await expect(page.getByRole("list")).toMatchSemanticSnapshotFile({
  transformers: {
    list: (snapshot, { transform }) => ({
      items: snapshot.children.map((child) => transform(child)),
    }),
  },
});
```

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
