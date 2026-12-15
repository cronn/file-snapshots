export {
  defineJsonFileMatcher,
  defineTextFileMatcher,
  defineFileSnapshotMatchers,
} from "./matchers/define-matchers";
export type {
  PlaywrightMatchValidationFileOptions,
  PlaywrightMatchTextFileOptions,
  PlaywrightMatchJsonFileOptions,
  PlaywrightValidationFileMatcherConfig,
  PlaywrightValidationFileMatchers,
} from "./matchers/types";
export { snapshotId } from "./references/snapshot-id";
export { defineConfig } from "./utils/config";

export {
  maskPattern,
  maskString,
  normalizeFileName,
  resolveNameAsFile,
  resolveNameAsFileSuffix,
  stringNormalizer,
} from "@cronn/lib-file-snapshots";
export type {
  FilePathResolver,
  FilePathResolverParams,
  JsonNormalizer,
  JsonNormalizerContext,
  Normalizer,
  NormalizerWithContext,
  SnapshotId,
  SnapshotIdOptions,
  SnapshotReference,
  TextNormalizer,
} from "@cronn/lib-file-snapshots";
