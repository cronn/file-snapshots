# Custom Snapshots

The function `rawSnapshot` provides the raw element snapshot in a strictly typed structure. This format is not well suited to be read by humans, but can be used to derive custom snapshot formats, e.g., for HTML tables.

```ts
import {
  type NodeSnapshot,
  rawSnapshot,
} from "@cronn/playwright-semantic-snapshots";

test("matches custom snapshot", async ({ page }) => {
  const tableSnapshot = await rawSnapshot(page.getByRole("table"));
  const markdownTable = transformToMarkdownTable(tableSnapshot);

  await expect(markdownTable).toMatchTextFile({ fileExtension: "md" });
});

function transformToMarkdownTable(snapshot: Array<NodeSnapshot>): string {
  // transform table snapshot to markdown table
}
```

## Utility Functions for Custom Snapshots

| Function      | Description                                                      |
| ------------- | ---------------------------------------------------------------- |
| `filter`      | Filters node snapshots based on the provided predicate function. |
| `includeRole` | Includes only elements with the specified role.                  |
| `excludeRole` | Excludes elements with the specified role.                       |
