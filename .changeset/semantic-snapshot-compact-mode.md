---
"@cronn/playwright-semantic-snapshots": minor
---

Add compact mode for semantic snapshots

`compactMode()` creates snapshot options for a compact snapshot focusing on the content and state visible to a user. It combines the compact reducers, which remove e.g. separators, the options of collapsed selects, text-only paragraph wrappers, inline formatting and attributes like heading levels or link URLs, with the compact transformers, which serialize regular lists, tables and description lists as arrays and objects.

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile(compactMode());
```

Further options are passed to `compactMode`: the specified `reducers` are applied after the compact reducers, and the specified `transformers` take precedence over the compact transformers.

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile(
  compactMode({ name: "order", filter: excludeRole("navigation") }),
);
```
