---
"@cronn/playwright-semantic-snapshots": minor
---

Add compact mode for semantic snapshots

The new option `compact` of `toMatchSemanticSnapshotFile` and `semanticSnapshot` creates a compact snapshot focusing on the content and state visible to a user. It removes redundant labels, separators, rowgroups, the options of collapsed selects, text-only paragraph wrappers, inline formatting and attributes like heading levels or link URLs, and serializes regular lists, tables and description lists as arrays and objects. Irregular markup falls back to the explicit serialization of each element.

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  compact: true,
});
```

The default snapshot format is unchanged.
