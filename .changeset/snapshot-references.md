---
"@cronn/lib-file-snapshots": minor
"@cronn/playwright-file-snapshots": minor
---

Add snapshot references: `includes` replaces parts of JSON snapshots that equal another snapshot with a placeholder, `base` stores a snapshot as unified diff against another snapshot. Snapshots are referenced by `name` or by IDs created with `snapshotId`, which are stored like the `name` option depending on where they are created, or globally with option `global`. Diffs of failing assertions show referenced snapshots expanded
