---
"@cronn/playwright-semantic-snapshots": minor
---

Apply role-based transformers to descendants passed to `transform`

The `transform` function passed to a role-based transformer now applies the transformers registered for the roles of descendants, e.g. of a list nested in a list item. The passed snapshot itself, or a modified copy of it, still receives the default transformation.

```ts
await expect(page.getByRole("list")).toMatchSemanticSnapshotFile({
  transformers: {
    list: (snapshot, { transform }) => ({
      items: snapshot.children.map((child) => transform(child)),
    }),
    // now also applied to the list items passed to `transform`
    listitem: (snapshot) => getTextContent(snapshot.children),
  },
});
```
