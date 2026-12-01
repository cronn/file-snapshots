---
"@cronn/playwright-semantic-snapshots": minor
---

Rename package `@cronn/element-snapshot` to `@cronn/playwright-semantic-snapshots`

**Migration**

Replace the package:

```shell
pnpm remove @cronn/element-snapshot
pnpm add -D @cronn/playwright-semantic-snapshots
```

Update the imports and the renamed exports:

```ts
// Before
import { defineElementSnapshotMatchers } from "@cronn/element-snapshot";

export const expect = defineElementSnapshotMatchers();

// After
import { defineSemanticSnapshotMatchers } from "@cronn/playwright-semantic-snapshots";

export const expect = defineSemanticSnapshotMatchers();
```

| `@cronn/element-snapshot`       | `@cronn/playwright-semantic-snapshots` |
| ------------------------------- | -------------------------------------- |
| `defineElementSnapshotMatchers` | `defineSemanticSnapshotMatchers`       |
| `ElementSnapshotMatchers`       | `SemanticSnapshotMatchers`             |

All other exports, the matchers and the snapshot format are unchanged, so existing validation files remain valid.
