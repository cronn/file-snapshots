import { mergeInlineFormatting } from "../reducers/merge-inline-formatting";
import { omitAttributes } from "../reducers/omit-attributes";
import { removeCollapsedOptions } from "../reducers/remove-collapsed-options";
import { removeEmptySeparators } from "../reducers/remove-empty-separators";
import { removeEmptyStatusRegions } from "../reducers/remove-empty-status-regions";
import { removeObsoletePlaceholders } from "../reducers/remove-obsolete-placeholders";
import { unwrapRowgroups } from "../reducers/unwrap-rowgroups";
import { unwrapTextParagraphs } from "../reducers/unwrap-text-paragraphs";
import { compactDescriptionList } from "../transformers/compact-description-list";
import { compactList } from "../transformers/compact-list";
import { compactTable } from "../transformers/compact-table";
import type { SnapshotReducer } from "../types/reducer";
import type { RoleBasedSnapshotTransformers } from "../types/transformer";

import type { SemanticSnapshotOptions } from "./snapshot";

const COMPACT_REDUCERS: ReadonlyArray<SnapshotReducer> = [
  omitAttributes(["extended"]),
  removeObsoletePlaceholders,
  removeCollapsedOptions,
  removeEmptySeparators,
  removeEmptyStatusRegions,
  unwrapRowgroups,
  mergeInlineFormatting,
  unwrapTextParagraphs,
];

const COMPACT_TRANSFORMERS: RoleBasedSnapshotTransformers = {
  list: compactList,
  table: compactTable,
  grid: compactTable,
  descriptionlist: compactDescriptionList,
};

/**
 * Creates snapshot options for a compact snapshot focusing on the content and
 * state visible to a user
 *
 * Removes details which are not visible to a user, e.g. separators, link URLs
 * or heading levels, while keeping the state of controls. Lists, tables and
 * description lists of regular structure are serialized as arrays and objects.
 * Irregular markup falls back to the explicit serialization of each element,
 * so that deviations remain visible.
 *
 * The specified `reducers` are applied after the compact reducers, and the
 * specified `transformers` take precedence over the compact transformers for
 * the same roles. All other options are passed through.
 *
 * @example
 * await expect(page.getByRole("main")).toMatchSemanticSnapshotFile(
 *   compactMode(),
 * );
 *
 * @example
 * await expect(page.getByRole("main")).toMatchSemanticSnapshotFile(
 *   compactMode({ name: "address", filter: excludeRole("img") }),
 * );
 */
export function compactMode<TOptions extends SemanticSnapshotOptions>(
  options?: TOptions,
): TOptions {
  return {
    ...options,
    reducers: [...COMPACT_REDUCERS, ...(options?.reducers ?? [])],
    transformers: { ...COMPACT_TRANSFORMERS, ...options?.transformers },
  } as TOptions;
}
