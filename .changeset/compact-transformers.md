---
"@cronn/playwright-semantic-snapshots": minor
---

Add experimental compact transformers for lists, tables and description lists

The role-based transformers `compactList`, `compactTable` and `compactDescriptionList` serialize lists, tables and description lists of regular structure as arrays and objects. Repeated column headers and terms are suffixed, e.g. `"Price #2"`. Irregular markup falls back to the explicit serialization of each element.

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  transformers: {
    list: compactList,
    table: compactTable,
    grid: compactTable,
    descriptionlist: compactDescriptionList,
  },
});
// { "list": ["Apple", "Pear"] }
// { "table": [{ "Product": "Laptop", "Qty": "1" }] }
// { "descriptionlist": { "Status": "Processing" } }
```
