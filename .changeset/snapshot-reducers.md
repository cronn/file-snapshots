---
"@cronn/playwright-semantic-snapshots": minor
---

Add experimental option `reducers` to reduce snapshots before they are transformed

Reducers remove, replace, unwrap or merge elements. They are applied bottom-up after the `filter`, but before `transformers` and the `defaultTransformer`. The factories `removeNodes` and `unwrapNodes` create reducers from filter predicates.

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  reducers: [
    removeNodes(includeRole("navigation")),
    unwrapNodes(includeRole("group")),
  ],
});
```
