# @cronn/playwright-file-snapshots

## 2.4.3

### Patch Changes

- Updated dependencies [36ecc6c]
  - @cronn/lib-file-snapshots@1.3.3

## 2.4.2

### Patch Changes

- 33c3619: Add package keywords
- Updated dependencies [33c3619]
  - @cronn/lib-file-snapshots@1.3.2

## 2.4.1

### Patch Changes

- 4ebba5c: Improve README documentation with essential usage
- af74b59: Use `[NAME]` instead of `<NAME>` as marker for masked values in documentation examples
- Updated dependencies [4ebba5c]
- Updated dependencies [af74b59]
  - @cronn/lib-file-snapshots@1.3.1

## 2.4.0

### Minor Changes

- f5bc0da: Drop support for Node.js 22. The minimum supported version is now Node.js 24.8.0.

### Patch Changes

- Updated dependencies [f5bc0da]
  - @cronn/lib-file-snapshots@1.3.0

## 2.3.0

### Minor Changes

- 3ab3f38: Add support for `updateSnapshots=default` introduced in Playwright 1.64

## 2.2.2

### Patch Changes

- 9fd9ca4: Use version range for prod dependencies
- Updated dependencies [9fd9ca4]
  - @cronn/lib-file-snapshots@1.2.2

## 2.2.1

### Patch Changes

- aa786d0: Drop support for Node.js 20
- Updated dependencies [aa786d0]
  - @cronn/lib-file-snapshots@1.2.1

## 2.2.0

### Minor Changes

- f12d302: Add `defineConfig` helper for shared configuration

### Patch Changes

- fbb90fa: Re-export `Normalizer` and `NormalizerWithContext` interfaces from `@cronn/lib-file-snapshots`

## 2.1.0

### Minor Changes

- f0ea737: Provide `maskPattern` normalizer
- f0ea737: Provide `maskString` normalizer
- f0ea737: Provide `stringNormalizer` normalizer

### Patch Changes

- Updated dependencies [f0ea737]
- Updated dependencies [f0ea737]
- Updated dependencies [f0ea737]
  - @cronn/lib-file-snapshots@1.2.0

## 2.0.1

### Patch Changes

- 60fcb73: Filter `expect` steps with complex locator expressions.
  Match any locator expression instead of only simple single-method locators, enabling support for chained locator methods like `locator('body').getByRole('textbox', { name: 'my-input' })`.

## 2.0.0

### Major Changes

- a0d8450: Breaking change: Rename `defineValidationFileExpect` to `defineFileSnapshotMatchers`

### Minor Changes

- bc699fa: Export matcher factories to define custom JSON and text snapshots

### Patch Changes

- 1d9e54e: Export `PlaywrightValidationFileMatchers` interface

## 1.0.4

### Patch Changes

- Updated dependencies [d97e811]
  - @cronn/lib-file-snapshots@1.1.1

## 1.0.3

### Patch Changes

- Updated dependencies [022cf3b]
- Updated dependencies [6da034e]
  - @cronn/lib-file-snapshots@1.1.0

## 1.0.2

### Patch Changes

- 42307e8: Restructure READMEs to focus on getting started and link to documentation site

## 1.0.1

### Patch Changes

- Updated dependencies [3ddb7af]
  - @cronn/lib-file-snapshots@1.0.1

## 1.0.0

### Major Changes

- 3da5fd7: Release v1

### Patch Changes

- 1b737a6: Define full git URL for `repository.url` in `package.json`
- Updated dependencies [3da5fd7]
- Updated dependencies [1b737a6]
  - @cronn/lib-file-snapshots@1.0.0

## 0.38.1

### Patch Changes

- 93e2ae6: Migrate from tsup to tsdown
- Updated dependencies [93e2ae6]
  - @cronn/lib-file-snapshots@0.19.1

## 0.38.0

### Minor Changes

- c72e330: Fix: Matcher result message changes after writing file snapshots

### Patch Changes

- Updated dependencies [c72e330]
  - @cronn/lib-file-snapshots@0.19.0

## 0.37.0

### Minor Changes

- da5ff83: Automatically update validation files when `updateSnapshots` is `all` or `changed`

### Patch Changes

- Updated dependencies [da5ff83]
  - @cronn/lib-file-snapshots@0.18.0

## 0.36.0

### Minor Changes

- a9b2c00: Breaking change: Extract `snapshotAria` to package `@cronn/aria-snapshot`

## 0.35.0

### Minor Changes

- 5046371: Breaking change: Move element snapshot functions to `@cronn/element-snapshot`

## 0.34.0

### Minor Changes

- ef9a49a: Snapshot element with role `radiogroup`
- 1dad07c: Fix: Internal value of element with role `radio` is visible in snapshot
- c47a0c2: Fix: Element snapshot of role-based `combobox` element is missing when the element is collapsed
- aaf981b: Fix: Value for input- and button-based `combobox` elements is not resolved from visible value
- c47a0c2: Include `options` in snapshot for `combobox` element even when it is collapsed

### Patch Changes

- Updated dependencies [ef9a49a]
- Updated dependencies [1dad07c]
- Updated dependencies [c47a0c2]
- Updated dependencies [aaf981b]
- Updated dependencies [c47a0c2]
  - @cronn/element-snapshot@0.8.0

## 0.33.0

### Minor Changes

- a33a2f6: Snapshot elements with role `progressbar`

### Patch Changes

- Updated dependencies [a33a2f6]
  - @cronn/element-snapshot@0.7.0

## 0.32.0

### Minor Changes

- 4e1e245: Fix: Snapshot for element with role `combobox` is not simplified when it has a name only
- 37b43d6: Snapshot buttons with role `combobox`
- f1367bf: Snapshot elements with role `group`
- 9009cb4: Snapshot attributes `aria-readonly` and `aria-required` on input elements

### Patch Changes

- Updated dependencies [37b43d6]
- Updated dependencies [f1367bf]
- Updated dependencies [9009cb4]
  - @cronn/element-snapshot@0.6.0

## 0.31.0

### Minor Changes

- 9aa2f69: Add `pressed` attribute to element snapshot for role `button`

### Patch Changes

- Updated dependencies [9aa2f69]
  - @cronn/element-snapshot@0.5.0

## 0.30.0

### Minor Changes

- 9daed44: Expose all element snapshot types
- 0c481a6: Add option `updateDelay` for repeatable snapshots

### Patch Changes

- Updated dependencies [9daed44]
  - @cronn/element-snapshot@0.4.0

## 0.29.0

### Minor Changes

- a1c7bba: Add `sort` attribute to element snapshot for role `columnheader`
- 35faaa1: Snapshot attributes `url` and `disabled` for elements with role `menuitem`

### Patch Changes

- Updated dependencies [a1c7bba]
- Updated dependencies [a9baddc]
- Updated dependencies [35faaa1]
  - @cronn/element-snapshot@0.3.0

## 0.28.0

### Minor Changes

- ce5ceea: Disable snapshot retries when update "all" snapshots is configured
- 3b4f352: Fix: Typing for `toMatchTextFile` does not allow to pass promises or functions as value

## 0.27.0

### Minor Changes

- 495edc9: Fix: Package element-snapshot cannot be published

### Patch Changes

- Updated dependencies [495edc9]
  - @cronn/element-snapshot@0.2.0

## 0.26.0

### Minor Changes

- 433e2be: Expose `snapshotElementRaw` to enable implementing custom snapshot transformers
- be14dd0: Publish element snapshot package separately

### Patch Changes

- Updated dependencies [be14dd0]
  - @cronn/element-snapshot@0.1.0

## 0.25.0

### Minor Changes

- 07f6680: Include elements with `opacity: 0` in element snapshots

## 0.24.1

### Patch Changes

- Updated dependencies [8cdb307]
  - @cronn/lib-file-snapshots@0.17.0

## 0.24.0

### Minor Changes

- 52ec9b3: Add element snapshot for roles `tablist`, `tab` and `tabpanel`

### Patch Changes

- dae635a: Fix: Import `yaml` dynamically to prevent error when package is installed without optional peer dependency

## 0.23.0

### Minor Changes

- 0cf2d39: Add attribute `expanded` to element snapshot of buttons
- 664d65a: Add element snapshot for role `alertdialog`
- 1860c45: Filter visually hidden elements from element snapshot
- d07feac: Add element snapshot for role `alert`
- 0cf2d39: Add element snapshot for roles `menu` and `menuitem`

## 0.22.0

### Minor Changes

- 9704d8e: Add element snapshot for `role="dialog"`
- ac8203a: Add attribute `placeholder` to element snapshot of inputs

## 0.21.0

### Minor Changes

- e23b26b: Add option `fileExtension` to matcher `toMatchTextFile`

### Patch Changes

- Updated dependencies [f5ad3b7]
  - @cronn/lib-file-snapshots@0.16.0

## 0.20.0

### Minor Changes

- a7ab610: Rename DOM Snapshot to Element Snapshot to avoid misconception
- a7ab610: Breaking change: Renamed `snapshotDom` to `snapshotElement`
- d10dc7f: Render empty element snapshots as empty string in DOM snapshots

## 0.19.0

### Minor Changes

- 976ffb1: Fix: Default `validationDir` and `outputDir` depend on CWD
- e6701cd: Filter irrelevant and not yet supported elements from DOM snapshots
- c0402bb: Add disabled state to DOM snapshot of button
- 976ffb1: Enable defining default `validationDir` and `outputDir` with framework-dependent absolute path

### Patch Changes

- Updated dependencies [976ffb1]
  - @cronn/lib-file-snapshots@0.15.0

## 0.18.0

### Minor Changes

- 70a6d51: Validate context-dependent element roles in DOM snapshots

## 0.17.0

### Minor Changes

- c4ffc11: Breaking change: Removed config option `soft` with default value `true`. Use `defineValidationFileExpect().configure({ soft: true })` to restore the old behavior.

## 0.16.0

### Minor Changes

- 366ba5f: Enable DOM Snapshots for the roles `grid` and `gridcell`

### Patch Changes

- 1afaceb: Fix: `package-directory` is not defined as production dependency

## 0.15.2

### Patch Changes

- dbd5efc: Fix: Snapshot library is imported using wrong path when installed as dependency

## 0.15.1

### Patch Changes

- 2dd2ef2: Fix: DOM Snapshot library is missing in published package

## 0.15.0

### Minor Changes

- 63b1fe7: Resolve `titlePath` from `TestStepInfo` (introduced in Playwright 1.55.0)

## 0.14.0

### Minor Changes

- 760c65b: Breaking change: Removed configuration option `filterSteps` in favor of `resolveFilePath`
- 760c65b: Introduced option `resolveFilePath` on configuration and matcher level to enable custom file paths
- 760c65b: Breaking change: Removed matcher option `namingStrategy` in favor of `resolveFilePath`

### Patch Changes

- Updated dependencies [760c65b]
  - @cronn/lib-file-snapshots@0.14.0

## 0.13.0

### Minor Changes

- 2000932: Snapshot landmarks
- 5ce17e8: Exclude elements with `aria-hidden="true"` from DOM Snapshots
- 0615e16: Snapshot description lists
- 137bbec: Snapshot tables
- f5c172a: Snapshot descriptions
- 506f9cb: Ignore elements with `role="presentation"` and `role="none"` in DOM Snapshots

### Patch Changes

- c9f1d67: Fix: Explicit element roles of container elements are not validated
- d37bf2a: Fix: `li` is resolved to `listitem` outside list

## 0.12.0

### Minor Changes

- 756a233: Snapshot elements with role `combobox`
- 9fe8f39: Snapshot multi select elements
- 2152587: Exclude combobox options from DOM Snapshots by default
- 2152587: Add DOM Snapshot option `includeComboboxOptions`
- 62a2b52: Enable configuration of `indentSize` for JSON file snapshots

### Patch Changes

- Updated dependencies [62a2b52]
  - @cronn/lib-file-snapshots@0.13.0

## 0.11.0

### Minor Changes

- 84ad807: Introduce DOM Snapshots (experimental)

## 0.10.0

### Minor Changes

- 78c9704: Breaking change: All file matchers are now asynchronous and must be awaited
- 78c9704: Breaking change: Promise values passed to file matchers are now automatically awaited
- 78c9704: Introduce snapshot retries

### Patch Changes

- Updated dependencies [77a885b]
  - @cronn/lib-file-snapshots@0.12.0

## 0.9.0

### Minor Changes

- 5685183: Fix: expect.toPass steps appear in title path

### Patch Changes

- 26fe3b4: Simplify `ValidationFileMatcher` interface
- 554c6aa: Rename actual file to output file for consistency
- Updated dependencies [26fe3b4]
- Updated dependencies [0e0681b]
- Updated dependencies [2a35553]
- Updated dependencies [eff0212]
- Updated dependencies [923b9c2]
- Updated dependencies [77e864a]
  - @cronn/lib-file-snapshots@0.11.0

## 0.8.2

### Patch Changes

- Updated dependencies [3437498]
  - @cronn/lib-file-snapshots@0.10.0

## 0.8.1

### Patch Changes

- Updated dependencies [8bdd71a]
- Updated dependencies [8bdd71a]
  - @cronn/lib-file-snapshots@0.9.0

## 0.8.0

### Minor Changes

- 46b2c56: Fix: Matcher error message is not visible
- 46b2c56: Make soft assertion behavior configurable

### Patch Changes

- ac8d724: Improve matcher error message
- 49bd0d7: Fix: Snapshot name is used as matcher name

## 0.7.0

### Minor Changes

- 8eb76f5: Introduce option `namingStrategy` for file matchers
- 8eb76f5: Breaking change: Use `file` as default `namingStrategy`

### Patch Changes

- Updated dependencies [d33e703]
- Updated dependencies [0695b55]
- Updated dependencies [d33e703]
  - @cronn/lib-file-snapshots@0.8.0

## 0.6.0

### Minor Changes

- 7a612c3: Fix: Sibling test steps are included in snapshot file path

### Patch Changes

- Updated dependencies [21adc17]
  - @cronn/lib-file-snapshots@0.7.0

## 0.5.0

### Minor Changes

- 9c1f044: Enable filtering test steps which should not be part the snapshot file path

### Patch Changes

- 1275d95: Re-export normalizer types from lib-file-snapshots to avoid importing from implicit dependency

## 0.4.0

### Minor Changes

- bb16c6a: Introduce JSON-based ARIA snapshots

### Patch Changes

- Updated dependencies [3e556d6]
  - @cronn/lib-file-snapshots@0.6.0

## 0.3.1

### Patch Changes

- 640772f: Expose interfaces for matcher options

## 0.3.0

### Minor Changes

- ae4de2c: Enable definition of custom normalizers for `toMatchTextFile` and `toMatchJsonFile`

### Patch Changes

- Updated dependencies [a456239]
  - @cronn/lib-file-snapshots@0.5.0

## 0.2.0

### Minor Changes

- 3d9d692: Breaking change: Replaced `toMatchValidationFile` by file-based matchers `toMatchJsonFile` and `toMatchTextFile`.

### Patch Changes

- b3f93ce: Change repo URLs after rename
- Updated dependencies [8dd1d95]
- Updated dependencies [b3f93ce]
- Updated dependencies [082aa27]
  - @cronn/lib-file-snapshots@0.4.0

## 0.1.0

### Minor Changes

- e5a8257: Initial release
