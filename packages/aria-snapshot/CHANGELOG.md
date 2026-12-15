# @cronn/aria-snapshot

## 2.1.3

### Patch Changes

- @cronn/playwright-file-snapshots@2.4.3

## 2.1.2

### Patch Changes

- 33c3619: Add package keywords
- Updated dependencies [33c3619]
  - @cronn/playwright-file-snapshots@2.4.2

## 2.1.1

### Patch Changes

- 4ebba5c: Improve README documentation with essential usage
- Updated dependencies [4ebba5c]
- Updated dependencies [af74b59]
  - @cronn/playwright-file-snapshots@2.4.1

## 2.1.0

### Minor Changes

- f5bc0da: Drop support for Node.js 22. The minimum supported version is now Node.js 24.8.0.

### Patch Changes

- Updated dependencies [f5bc0da]
  - @cronn/playwright-file-snapshots@2.4.0

## 2.0.6

### Patch Changes

- Updated dependencies [3ab3f38]
  - @cronn/playwright-file-snapshots@2.3.0

## 2.0.5

### Patch Changes

- 9fd9ca4: Use version range for prod dependencies
- Updated dependencies [9fd9ca4]
  - @cronn/playwright-file-snapshots@2.2.2

## 2.0.4

### Patch Changes

- aa786d0: Drop support for Node.js 20
- Updated dependencies [aa786d0]
  - @cronn/playwright-file-snapshots@2.2.1

## 2.0.3

### Patch Changes

- Updated dependencies [f12d302]
- Updated dependencies [fbb90fa]
  - @cronn/playwright-file-snapshots@2.2.0

## 2.0.2

### Patch Changes

- Updated dependencies [f0ea737]
- Updated dependencies [f0ea737]
- Updated dependencies [f0ea737]
  - @cronn/playwright-file-snapshots@2.1.0

## 2.0.1

### Patch Changes

- 60fcb73: Filter `expect` steps with complex locator expressions.
  Match any locator expression instead of only simple single-method locators, enabling support for chained locator methods like `locator('body').getByRole('textbox', { name: 'my-input' })`.
- Updated dependencies [60fcb73]
  - @cronn/playwright-file-snapshots@2.0.1

## 2.0.0

### Major Changes

- 3434b50: Breaking change: Rename `snapshotAria` to `ariaSnapshot`
- 71b9b3c: Provide `toMatchAriaSnapshotFile` matcher

### Patch Changes

- Updated dependencies [a0d8450]
- Updated dependencies [bc699fa]
- Updated dependencies [1d9e54e]
  - @cronn/playwright-file-snapshots@2.0.0

## 1.0.1

### Patch Changes

- 42307e8: Restructure READMEs to focus on getting started and link to documentation site

## 1.0.0

### Major Changes

- 3da5fd7: Release v1

### Patch Changes

- 1b737a6: Define full git URL for `repository.url` in `package.json`

## 0.1.1

### Patch Changes

- 93e2ae6: Migrate from tsup to tsdown

## 0.1.0

### Minor Changes

- a9b2c00: Breaking change: Extract `snapshotAria` to package `@cronn/aria-snapshot`
