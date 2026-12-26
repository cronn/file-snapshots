---
"@cronn/playwright-semantic-snapshots": minor
---

Add experimental compact reducers which remove details not visible to a user

`removeEmptySeparators`, `removeEmptyStatusRegions`, `unwrapRowgroups`, `removeCollapsedOptions`, `unwrapTextParagraphs`, `mergeInlineFormatting`, `omitAttributes` and `removeObsoletePlaceholders` can be applied with the option `reducers`. `ATTRIBUTE_KINDS` classifies every attribute as `state`, `content`, `structure` or `extended`.

```ts
await expect(page.getByRole("main")).toMatchSemanticSnapshotFile({
  reducers: [
    omitAttributes(["extended"]),
    removeEmptySeparators,
    mergeInlineFormatting,
    unwrapTextParagraphs,
  ],
});
```
