# @cronn/playwright-semantic-snapshots

## 1.1.0

### Minor Changes

- b6210fe: Support `aria-haspopup` on buttons as `hasPopup` attribute
- 20c165e: Support HTML `<dialog>` elements, marking dialogs opened via `showModal()` as `modal`

### Patch Changes

- Updated dependencies [36ecc6c]
  - @cronn/lib-file-snapshots@1.3.3
  - @cronn/playwright-file-snapshots@2.4.3

## 1.0.0

### Major Changes

- 3ecc22e: Release first stable version 1.0.0

### Patch Changes

- 33c3619: Add package keywords
- Updated dependencies [33c3619]
  - @cronn/playwright-file-snapshots@2.4.2
  - @cronn/lib-file-snapshots@1.3.2

## 0.36.0

### Minor Changes

- 51bbd02: Rename package `@cronn/element-snapshot` to `@cronn/playwright-semantic-snapshots`

  **Migration**

  Replace the package:

  ```shell
  pnpm remove @cronn/element-snapshot
  pnpm add -D @cronn/playwright-semantic-snapshots
  ```

  Update the imports and the renamed exports:

  ```ts
  // Before
  import { defineElementSnapshotMatchers } from "@cronn/element-snapshot";

  export const expect = defineElementSnapshotMatchers();

  // After
  import { defineSemanticSnapshotMatchers } from "@cronn/playwright-semantic-snapshots";

  export const expect = defineSemanticSnapshotMatchers();
  ```

  | `@cronn/element-snapshot`       | `@cronn/playwright-semantic-snapshots` |
  | ------------------------------- | -------------------------------------- |
  | `defineElementSnapshotMatchers` | `defineSemanticSnapshotMatchers`       |
  | `ElementSnapshotMatchers`       | `SemanticSnapshotMatchers`             |

  All other exports, the matchers and the snapshot format are unchanged, so existing validation files remain valid.

## 0.35.3

### Patch Changes

- 4ebba5c: Improve README documentation with essential usage
- Updated dependencies [4ebba5c]
- Updated dependencies [af74b59]
  - @cronn/playwright-file-snapshots@2.4.1
  - @cronn/lib-file-snapshots@1.3.1

## 0.35.2

### Patch Changes

- 58b131b: Omit children in semantic snapshots when they are text only and equal to the `value` attribute

  ```json
  // Before
  { "combobox": "Combobox", "value": "Selected Value", "children": "Selected Value" }

  // After
  { "combobox": "Combobox", "value": "Selected Value" }
  ```

## 0.35.1

### Patch Changes

- 024ace0: Preserve decimal `aria-valuenow` values of progressbars instead of truncating them
- 07d0670: Resolve the `disabled` attribute using the browser's computed disabled state. Form controls disabled via `<fieldset disabled>`, `<optgroup disabled>`, a disabled `<select>` or `ElementInternals` are now snapshotted as `disabled`
- 056e262: Resolve the name of a `<fieldset>` from its first child `<legend>` only. Legends of nested fieldsets or other descendants are no longer used as the name of the outer fieldset
- 716e41c: Resolve the level of native headings from `aria-level` when present
- f4e198e: Omit value of indeterminate `<progress>` elements instead of reporting `0`
- 0f80327: Resolve the `readonly` and `required` attributes using the browser's native state. The attributes are no longer snapshotted on elements that don't support them, such as `readonly` on `<select>` or checkboxes and `required` on range inputs
- ecb9ec2: Snapshot elements with `role="heading"` instead of dropping them together with their children

## 0.35.0

### Minor Changes

- 0b314a1: **Breaking change**: Options of `combobox` elements are no longer collected in the `options` attribute, but snapshotted as children. Options of a listbox referenced via `aria-controls` are part of the snapshot of the listbox itself.

  Removed `comboboxTransformer`, since there are no options left to include or exclude.

  To exclude the options of comboboxes as before, register a transformer omitting the children:

  ```ts
  await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
    transformers: {
      combobox: (snapshot, { transform }) =>
        transform({ ...snapshot, children: [] }),
    },
  });
  ```

- fd34048: Resolve `<input>` elements with an associated `<datalist>` as `combobox`
- d13f4be: Add `multiselectable` attribute to `listbox` and resolve `<select>` elements with `multiple` attribute or `size` greater than 1 as `listbox`. Listboxes now provide the same attributes as comboboxes except `value`, including `expanded`.
- 3520771: Snapshot `<optgroup>` elements as `group`, named by their `label` attribute, instead of flattening their options into the parent `<select>`

### Patch Changes

- fd34048: Resolve the accessible name of `<option>` elements from the `label` attribute before their text content
- 90c0a54: Resolve the implicit role of `<th>` elements from the cells of their parent row

## 0.34.0

### Minor Changes

- 5e7f9eb: Support `<details>` elements, which are snapshotted as `group`
- 5b1f283: Support lists of element references in `aria-labelledby`, `aria-describedby` and `aria-controls`

### Patch Changes

- c9b7eaf: Report `"checked": "mixed"` for native checkboxes in the indeterminate state
- 22dda0b: Detect hidden elements by their computed style instead of the `hidden` attribute: Elements with a `hidden` attribute overridden by CSS are now included, while content of closed `<details>` elements and elements with `content-visibility: hidden` is now excluded
- dc151b6: Resolve `<input type="tel">` with role `textbox` instead of `searchbox`
- baef578: Resolve accessible names from `<label>` elements using the browser's native label association: controls with multiple labels combine their text, and labels no longer name nested controls or non-labelable elements they don't reference
- 96658ae: Resolve selected state of `<option>` elements from the current selection instead of the `selected` attribute

## 0.33.1

### Patch Changes

- cdc78ff: Fix snapshots of elements inside iframes failing with `window.snapshotElement is not a function`

## 0.33.0

### Minor Changes

- f5bc0da: Drop support for Node.js 22. The minimum supported version is now Node.js 24.8.0.

### Patch Changes

- Updated dependencies [f5bc0da]
  - @cronn/lib-file-snapshots@1.3.0
  - @cronn/playwright-file-snapshots@2.4.0

## 0.32.2

### Patch Changes

- Updated dependencies [3ab3f38]
  - @cronn/playwright-file-snapshots@2.3.0

## 0.32.1

### Patch Changes

- 3a9a99a: Ignore leading and trailing whitespace in element references (`aria-labelledby`, `aria-describedby`, `aria-controls`)

## 0.32.0

### Minor Changes

- 47fa251: Unwrap a single child in semantic snapshots of elements with a name or attributes

### Patch Changes

- 1a5f55a: Fix maximum call stack size exceeded error when an HTML `<label>` references the input it surrounds

## 0.31.0

### Minor Changes

- 3c9088f: Add support for elements with `role="toolbar"`

  Snapshot elements with an explicit `toolbar` role. The `toolbar` role supports an accessible name from `aria-label`/`aria-labelledby`.

## 0.30.0

### Minor Changes

- 21b3876: Inject browser library without violating a strict content security policy

### Patch Changes

- 9fd9ca4: Use version range for prod dependencies
- Updated dependencies [9fd9ca4]
  - @cronn/lib-file-snapshots@1.2.2
  - @cronn/playwright-file-snapshots@2.2.2

## 0.29.0

### Minor Changes

- ae857a2: **Breaking change**: Removed `includeComboboxOptions` option from semantic snapshot

  Use `transformers.combobox` with `comboboxTransformer({ includeOptions: true })` instead.

- 8746be7: Add `defaultTransformer` option to replace the default transformation of semantic snapshots for all roles.

  The transformer is applied to every snapshot passed to the default transformation, including the ones a role transformer delegates via the `transform` function of its context. Transformers registered for a role take precedence. Its own context provides the built-in `transform` function, which can be wrapped to keep the default serialization of descendants.

- d50c690: Add `transformers` option to replace the default transformation of semantic snapshots per role.

  Transformers are keyed by role and applied after the filter, but before the default serialization. They may return any JSON-serializable value, and receive a context providing the recursive default `transform` function to transform untransformed children.

  The existing combobox handling is now a built-in transformer, exported as `comboboxTransformer`.

## 0.28.0

### Minor Changes

- 3ac43df: Add support for snapshotting `Page` targets

  When a Page is passed as target to `rawSnapshot`, `semanticSnapshot` or `expect.toMatchSemanticSnapshotFile`, the snapshot covers the `<body>` of the page.

## 0.27.0

### Minor Changes

- 400bb83: Support custom normalizers for Markdown table snapshots

  `markdownTableSnapshot` accepts a `normalizers` option that is applied to every table cell before serialization. This allows masking dynamic values such as dates and IDs, either per cell or across the whole table snapshot.

  **Breaking change:** The `normalizers` option of `toMatchMarkdownTableSnapshotFile` now takes Markdown Table normalizers instead of text normalizers. Text serializers applied after serialization, potentially breaking the Markdown Table format.

## 0.26.0

### Minor Changes

- 484af4b: Add support for arbitrary elements with `role="combobox"`

  Previously only `<select>`, `<input role="combobox">` and `<button role="combobox">` were snapshotted as a combobox, while any other element with `role="combobox"` was silently dropped together with its subtree. Such elements are now snapshotted as well, using their accessible text content as `value` — which covers component libraries rendering a combobox as a `<div>`, e.g. the Material UI `Select`. In addition, `aria-expanded` is now reported as the `expanded` attribute of a combobox.

- 393dfe2: Add support for elements with `role="tree"` and `role="treeitem"`

  Tree widgets were previously dropped from snapshots together with their subtree unless elements with implicit ARIA roles were used. A `tree` is now snapshotted as a named container, and a `treeitem` within a tree reports its ARIA states as `expanded`, `checked`, `selected` and `disabled` attributes. `aria-checked="mixed"` is preserved as `"mixed"`, and nested items wrapped in `role="group"` are snapshotted as children.

  See https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tree_role

## 0.25.0

### Minor Changes

- e619668: Flatten structure of semantic snapshots

  **Breaking change**: Semantic snapshots now have a different structure. To update existing snapshots, use Playwright's `--update-snapshots` flag.

  Before:

  ```json
  {
    "heading": {
      "name": "Heading",
      "level": 1
    }
  }
  ```

  After:

  ```json
  {
    "heading": "Heading",
    "level": 1
  }
  ```

## 0.24.0

### Minor Changes

- a0df8a5: Add support for elements with `role="insertion"`, `role="deletion"`, `role="mark"`, `role="subscript"` and `role="superscript"`

  Snapshot text-level elements with these roles, including their implicit HTML equivalents: `<ins>` (`insertion`), `<del>` (`deletion`), `<mark>` (`mark`), `<sub>` (`subscript`) and `<sup>` (`superscript`).

## 0.23.0

### Minor Changes

- 2a6a95b: Add support for elements with `role="note"`

  Snapshot elements with an explicit `note` role. The `note` role supports an accessible name from `aria-label`/`aria-labelledby`.

- 5e78d01: Add support for elements with `role="status"` and `role="log"`

  Snapshot live region elements with an explicit `status` or `log` role, including the implicit `status` role of the `<output>` element. Both roles support an accessible name from `aria-label`/`aria-labelledby`.

## 0.22.0

### Minor Changes

- fe65b66: Add support for `strong`, `em`, `blockquote` and `code` elements

  Snapshot the `strong`, `em`, `blockquote` and `code` elements using their implicit ARIA roles (`strong`, `emphasis`, `blockquote` and `code`). `blockquote` supports an accessible name from `aria-label`/`aria-labelledby`, while `strong`, `emphasis` and `code` prohibit naming.

### Patch Changes

- aa786d0: Drop support for Node.js 20
- Updated dependencies [aa786d0]
  - @cronn/playwright-file-snapshots@2.2.1
  - @cronn/lib-file-snapshots@1.2.1

## 0.21.0

### Minor Changes

- 4799e27: Add `aria-current` attribute support to link snapshots

  Link snapshots now include a `current` attribute when `aria-current` is set. Supported values are `true`, `false`, `page` and `step`.

- 6910e7d: Add support for table cell spanning attributes

  Add `colSpan` and `rowSpan` attributes to cell snapshots (cell, gridcell, rowheader, columnheader). Attributes are omitted when value is 1 (default).

## 0.20.0

### Minor Changes

- 55069ac: Infer role of `th` elements without `scope` attribute for simple table structures
- 2619324: Support `colgroup` and `rowgroup` scope attributes for table headers

### Patch Changes

- Updated dependencies [f12d302]
- Updated dependencies [fbb90fa]
  - @cronn/playwright-file-snapshots@2.2.0

## 0.19.2

### Patch Changes

- Updated dependencies [f0ea737]
- Updated dependencies [f0ea737]
- Updated dependencies [f0ea737]
  - @cronn/playwright-file-snapshots@2.1.0
  - @cronn/lib-file-snapshots@1.2.0

## 0.19.1

### Patch Changes

- 60fcb73: Filter `expect` steps with complex locator expressions.
  Match any locator expression instead of only simple single-method locators, enabling support for chained locator methods like `locator('body').getByRole('textbox', { name: 'my-input' })`.
- Updated dependencies [60fcb73]
  - @cronn/playwright-file-snapshots@2.0.1

## 0.19.0

### Minor Changes

- bc699fa: Provide `toMatchSemanticSnapshotFile` matcher
- cbb10b7: Breaking change: Rename `defineElementSnapshotExpect` to `defineElementSnapshotMatchers`
- a2d1197: Resolve accessible name from child content for elements with role `columnheader`, `rowheader`, `cell`, `gridcell`, `tab`, `option`, `term` and `definition`
- bc699fa: Provide `toMatchMarkdownTableSnapshotFile` matcher

### Patch Changes

- 6aac909: Introduce separate `RegionSnapshot`
- Updated dependencies [a0d8450]
- Updated dependencies [bc699fa]
- Updated dependencies [1d9e54e]
  - @cronn/playwright-file-snapshots@2.0.0

## 0.18.0

### Minor Changes

- 2bc684c: Fix: Semantic snapshot does not simplify `combobox` with just name

### Patch Changes

- Updated dependencies [d97e811]
  - @cronn/lib-file-snapshots@1.1.1

## 0.17.0

### Minor Changes

- adc4dd0: Support `disabled` attribute on elements with role `option`
- 1b0d800: Fix: Semantic snapshot for `combobox` is missing included options when combobox has no attributes
- bf2874c: Always include `placeholder` attribute in input snapshots

### Patch Changes

- 551fb44: Export `SemanticSnapshotOptions` interface
- 1c2c517: Use `MarkdownTableSerializer` from lib-file-snapshots
- dc4ed4e: Rename `RadiogroupSnapshot` to `RadioGroupSnapshot`
- dc4ed4e: Rename `ColumnheaderSnapshot` to `ColumnHeaderSnapshot`
- Updated dependencies [022cf3b]
- Updated dependencies [6da034e]
  - @cronn/lib-file-snapshots@1.1.0

## 0.16.0

### Minor Changes

- 6ea31df: Breaking change: Rename `snapshotElement` to `semanticSnapshot`
- 6ea31df: Breaking change: Rename `snapshotElementRaw` to `rawSnapshot`

### Patch Changes

- 42307e8: Restructure READMEs to focus on getting started and link to documentation site

## 0.15.0

### Minor Changes

- a839880: Add label role for `label` and `legend` elements
- 8bf27b7: Merge consecutive text nodes in snapshots

### Patch Changes

- e8f7291: Export `SnapshotByRole` type
- 0c3864a: Export `MarkdownTableSnapshotOptions` type

## 0.14.1

### Patch Changes

- fd5f90b: Export `markdownTableSnapshot` function

## 0.14.0

### Minor Changes

- 63d9bda: Rename `filterSnapshots` to `filter`
- 9135923: Export filter predicates `includeRole` and `excludeRole`
- 2dfc9f5: Export `filterByRole` utility function
- bdfdf61: Export `getTextContent` utility function
- 30144e1: Add markdown table snapshot format for tables and grids
- 0583ebb: Fix: Make `recurse` optional in `SnapshotFilterOptions`

### Patch Changes

- a95660f: Fix: Text snapshot has empty children after filtering

## 0.13.0

### Minor Changes

- e74bdf4: Make `attributes` and `children` required fields in `GenericElementSnapshot`
- 3888abb: Make `options` required field in `ComboboxSnapshot`

### Patch Changes

- 1b737a6: Define full git URL for `repository.url` in `package.json`

## 0.12.0

### Minor Changes

- d9447bd: Add `recurseFilter` option to control filter recursion behavior
- 295576b: Introduce role `descriptionlist` for HTML description list element
- 7daa13f: Ignore images without name
- b7ef2b2: Export `filterSnapshots` utility function

### Patch Changes

- 5212760: Export `ImageSnapshot` and `SeparatorSnapshot` types

## 0.11.0

### Minor Changes

- 39b52c2: Fix: Numeric attribute with non-numeric value is parsed to NaN
- 52805ef: Fix: Treat all children of `progressbar` and `separator` elements as presentational
- 45d6beb: Fix: Hidden text content is included in accessible name

### Patch Changes

- 93e2ae6: Migrate from tsup to tsdown

## 0.10.0

### Minor Changes

- c112776: Snapshot `hr` elements and elements with role `separator`
- 3e95a75: Snapshot `svg` elements
- 62506e6: Add option `filter` to selectively include elements in the snapshot
- 412f2d1: Snapshot `img` elements and elements with role `img`

## 0.9.0

### Minor Changes

- 5046371: Breaking change: Move element snapshot functions to `@cronn/element-snapshot`

### Patch Changes

- 908c982: Export type `RadiogroupSnapshot`

## 0.8.0

### Minor Changes

- ef9a49a: Snapshot element with role `radiogroup`
- 1dad07c: Fix: Internal value of element with role `radio` is visible in snapshot
- c47a0c2: Fix: Element snapshot of role-based `combobox` element is missing when the element is collapsed
- aaf981b: Fix: Value for input- and button-based `combobox` elements is not resolved from visible value
- c47a0c2: Include `options` in snapshot for `combobox` element even when it is collapsed

## 0.7.0

### Minor Changes

- a33a2f6: Snapshot elements with role `progressbar`

## 0.6.0

### Minor Changes

- 37b43d6: Snapshot buttons with role `combobox`
- f1367bf: Snapshot elements with role `group`
- 9009cb4: Snapshot attributes `aria-readonly` and `aria-required` on input elements

## 0.5.0

### Minor Changes

- 9aa2f69: Add `pressed` attribute to element snapshot for role `button`

## 0.4.0

### Minor Changes

- 9daed44: Expose all element snapshot types

## 0.3.0

### Minor Changes

- a1c7bba: Add `sort` attribute to element snapshot for role `columnheader`
- a9baddc: Expose types `NodeRole` and `ElementRole`
- 35faaa1: Snapshot attributes `url` and `disabled` for elements with role `menuitem`

## 0.2.0

### Minor Changes

- 495edc9: Fix: Package element-snapshot cannot be published

## 0.1.0

### Minor Changes

- be14dd0: Initial release
