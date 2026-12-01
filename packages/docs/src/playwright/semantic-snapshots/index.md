# Semantic Snapshots

Semantic Snapshots are a custom snapshot implementation inspired by [Playwright's ARIA Snapshots](https://playwright.dev/docs/aria-snapshots#aria-snapshots) and the [Accessibility Object Model](https://wicg.github.io/aom/explainer.html). They cover additional properties, e.g. validation attributes like `required` or `invalid` on form inputs, and are optimized to be serialized as JSON.

Semantic Snapshots are designed to be used in combination with [playwright-file-snapshots](/playwright/) for writing Playwright tests.

::: warning Experimental
Semantic Snapshots are currently experimental. Not all HTML elements, ARIA roles and attributes are covered. Breaking changes to the snapshot format are possible.
:::

## Installation

::: code-group

```shell [pnpm]
pnpm add -D @cronn/playwright-semantic-snapshots
```

```shell [npm]
npm install -D @cronn/playwright-semantic-snapshots
```

```shell [yarn]
yarn add -D @cronn/playwright-semantic-snapshots
```

:::

## Define Custom Matchers

Define the Custom Matchers as a reusable export (e.g. in `fixtures.ts`):

```ts [fixtures.ts]
import { defineSemanticSnapshotMatchers } from "@cronn/playwright-semantic-snapshots";

export const expect = defineSemanticSnapshotMatchers();
```

The function takes the same options as `defineFileSnapshotMatchers`. See [Configuration](/playwright/configuration) for a list of available configuration options.
