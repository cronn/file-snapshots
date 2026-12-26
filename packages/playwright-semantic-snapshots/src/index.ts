export { defineSemanticSnapshotMatchers } from "./playwright/matchers";

export type { ElementRole } from "./types/role";
export type { ElementSnapshot, NodeRole, NodeSnapshot } from "./types/snapshot";
export type { TextSnapshot } from "./types/elements/text";
export type { ButtonSnapshot } from "./types/elements/button";
export type {
  ContainerSnapshot,
  RegionSnapshot,
} from "./types/elements/container";
export type { DialogSnapshot } from "./types/elements/dialog";
export type { GroupSnapshot, RadioGroupSnapshot } from "./types/elements/group";
export type { HeadingSnapshot } from "./types/elements/heading";
export type { ImageSnapshot } from "./types/elements/image";
export type {
  ComboboxSnapshot,
  InputSnapshot,
  ListboxSnapshot,
  OptionSnapshot,
} from "./types/elements/input";
export type { LinkSnapshot } from "./types/elements/link";
export type { MenuItemSnapshot } from "./types/elements/list";
export type { ProgressbarSnapshot } from "./types/elements/progressbar";
export type { SeparatorSnapshot } from "./types/elements/separator";
export type { TabSnapshot } from "./types/elements/tab";
export type {
  CellSnapshot,
  ColumnHeaderSnapshot,
} from "./types/elements/table";
export type { TreeItemSnapshot } from "./types/elements/tree";
export type {
  SemanticSnapshotMatchers,
  MatchMarkdownTableSnapshotFileOptions,
  MatchSemanticSnapshotFileOptions,
} from "./types/matchers";

export {
  markdownTableSnapshot,
  type MarkdownTableSnapshotOptions,
} from "./playwright/markdown-table";
export {
  rawSnapshot,
  semanticSnapshot,
  type SemanticSnapshotOptions,
} from "./playwright/snapshot";

export type { SnapshotByRole } from "./types/snapshot";

export type {
  DefaultSnapshotTransformer,
  RoleBasedSnapshotTransformer,
  RoleBasedSnapshotTransformers,
  SnapshotTransformer,
  SnapshotTransformerContext,
} from "./types/transformer";

export { compactMode } from "./playwright/compact-mode";

export type { SnapshotReducer } from "./types/reducer";
export { removeNodes, unwrapNodes } from "./reducers/factories";

export {
  ATTRIBUTE_KINDS,
  type AttributeKind,
  type AttributeName,
} from "./types/attribute-kinds";
export { mergeInlineFormatting } from "./reducers/merge-inline-formatting";
export { omitAttributes } from "./reducers/omit-attributes";
export { removeCollapsedOptions } from "./reducers/remove-collapsed-options";
export { removeEmptySeparators } from "./reducers/remove-empty-separators";
export { removeEmptyStatusRegions } from "./reducers/remove-empty-status-regions";
export { removeObsoletePlaceholders } from "./reducers/remove-obsolete-placeholders";
export { unwrapRowgroups } from "./reducers/unwrap-rowgroups";
export { unwrapTextParagraphs } from "./reducers/unwrap-text-paragraphs";

export { compactDescriptionList } from "./transformers/compact-description-list";
export { compactList } from "./transformers/compact-list";
export { compactTable } from "./transformers/compact-table";

export { filter, filterByRole } from "./utils/filter";
export { includeRole, excludeRole } from "./utils/predicates";
export { getTextContent } from "./utils/text";
