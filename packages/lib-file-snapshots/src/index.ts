export {
  Table,
  type TableCell,
  type TableData,
  type TableRow,
} from "./models/table";

export {
  JsonSerializer,
  type JsonNormalizer,
  type JsonNormalizerContext,
} from "./serializers/json-serializer";
export {
  MarkdownTableSerializer,
  type MarkdownTableNormalizer,
} from "./serializers/markdown-table-serializer";
export {
  TextSerializer,
  type TextNormalizer,
} from "./serializers/text-serializer";

export { ValidationFileMatcher } from "./matcher/validation-file-matcher";
export {
  resolveNameAsFile,
  resolveNameAsFileSuffix,
} from "./matcher/file-path-resolver";

export {
  GLOBAL_SNAPSHOT_DIR,
  createSnapshotId,
  resolveSnapshotReference,
  type SnapshotIdContext,
  type SnapshotIdOptions,
} from "./references/snapshot-id";

export { stringNormalizer } from "./normalizers/string-normalizer";
export { maskPattern } from "./normalizers/mask-pattern";
export { maskString } from "./normalizers/mask-string";

export type {
  ValidationFileMatcherResult,
  ExpandedMatcherValues,
  FilePathResolver,
  FilePathResolverParams,
  UpdateSnapshotsType,
} from "./types/matcher";
export type { Normalizer, NormalizerWithContext } from "./types/normalizer";
export type { SnapshotSerializer } from "./types/serializer";
export type {
  SnapshotId,
  SnapshotInclude,
  SnapshotReference,
} from "./types/reference";

export { normalizeFileName } from "./utils/file";
export {
  isArray,
  isPlainObject,
  isString,
  type PlainObject,
} from "./utils/guards";
