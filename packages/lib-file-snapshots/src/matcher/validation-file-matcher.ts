import * as fs from "node:fs";
import * as path from "node:path";

import {
  DELTA_FILE_EXTENSION,
  applyDelta,
  createDelta,
  parseDelta,
} from "../references/delta";
import type {
  ExpandedMatcherValues,
  UpdateSnapshotsType,
  ValidationFileMatcherConfig,
  ValidationFileMatcherResult,
} from "../types/matcher";
import type { SnapshotInclude } from "../types/reference";
import type { SnapshotSerializer } from "../types/serializer";
import {
  addMissingFileMarker,
  readSnapshotFile,
  removeMissingFileMarker,
  toSnapshotId,
  writeSnapshotFile,
} from "../utils/file";

type MatcherValues = Pick<ValidationFileMatcherResult, "actual" | "expected">;

interface MatchContext {
  serializedActual: string;
  includes: Array<SnapshotInclude>;
  base: string | undefined;
}

interface MatcherFilePaths {
  outputFilePath: string;
  validationFilePath: string;
}

export class ValidationFileMatcher<TValue> {
  private readonly updateSnapshots: UpdateSnapshotsType;
  private readonly serializer: SnapshotSerializer<TValue>;
  private readonly validationDir: string;
  private readonly id: string;
  private readonly includeIds: Array<string>;
  private readonly baseId: string | undefined;
  private readonly filePaths: MatcherFilePaths;
  private validationFile: string | undefined;

  public constructor(config: ValidationFileMatcherConfig<TValue>) {
    this.updateSnapshots = config.updateSnapshots ?? "missing";
    this.serializer = config.serializer;
    this.validationDir = config.validationDir;
    this.id = toSnapshotId(config.filePath);
    this.includeIds = this.parseIncludeIds(config.includes ?? []);
    this.baseId = this.parseBaseId(config.base);
    this.filePaths = this.buildFilePaths(config);
    this.validationFile = this.readValidationFile();
  }

  public get isValidationFileMissing(): boolean {
    return this.validationFile === undefined;
  }

  public get isUpdate(): boolean {
    return (
      this.updateSnapshots === "all" ||
      (this.isValidationFileMissing && this.updateSnapshots === "missing")
    );
  }

  public matchFileSnapshot(actual: TValue): ValidationFileMatcherResult {
    const context: MatchContext = {
      serializedActual: this.serializer.serialize(actual),
      includes: this.readIncludes(),
      base:
        this.baseId === undefined
          ? undefined
          : this.readReferencedSnapshot(this.baseId),
    };
    const compactActual = this.compactActual(context);
    const expected = this.resolveExpected(compactActual, context.base);

    return this.createMatcherResult(
      { actual: compactActual, expected },
      context,
    );
  }

  private parseIncludeIds(includes: Array<string>): Array<string> {
    // excludes the snapshot itself, so includes can be configured as defaults
    return includes
      .map(toSnapshotId)
      .filter((includeId) => includeId !== this.id);
  }

  private parseBaseId(base: string | undefined): string | undefined {
    if (base === undefined) {
      return undefined;
    }

    const baseId = toSnapshotId(base);
    if (baseId === this.id) {
      throw new Error(`Snapshot '${this.id}' cannot be its own base.`);
    }

    return baseId;
  }

  private buildFilePaths(
    config: ValidationFileMatcherConfig<TValue>,
  ): MatcherFilePaths {
    const { validationDir, outputDir, filePath } = config;
    const filePathWithExtension = `${filePath}.${this.resolveFileExtension()}`;

    return {
      outputFilePath: path.join(outputDir, filePathWithExtension),
      validationFilePath: path.join(validationDir, filePathWithExtension),
    };
  }

  private resolveFileExtension(): string {
    const { fileExtension } = this.serializer;
    return this.baseId === undefined
      ? fileExtension
      : `${fileExtension}.${DELTA_FILE_EXTENSION}`;
  }

  private readValidationFile(): string | undefined {
    const { validationFilePath } = this.filePaths;

    if (!fs.existsSync(validationFilePath)) {
      return undefined;
    }

    return readSnapshotFile(validationFilePath);
  }

  /**
   * Replaces included snapshots with placeholders and creates the delta against the base
   */
  private compactActual(context: MatchContext): string {
    const { serializedActual, includes, base } = context;
    const actualWithPlaceholders =
      this.serializer.applyIncludes?.(serializedActual, includes) ??
      serializedActual;

    if (base === undefined) {
      return actualWithPlaceholders;
    }

    return this.createDelta(base, actualWithPlaceholders);
  }

  private createDelta(base: string, value: string): string {
    return createDelta({
      baseFileName: this.toFileName(this.baseId!),
      fileName: this.toFileName(this.id),
      base,
      value,
    });
  }

  /**
   * Recreates the delta of the validation file against the current base, so that line numbers and context lines
   * of hunks follow changes of the base which do not affect the changed lines.
   *
   * @return {string | undefined} The recreated delta, or `undefined` if the validation file does not apply to the base
   */
  private reanchorDelta(delta: string, base: string): string | undefined {
    if (removeMissingFileMarker(delta) !== delta) {
      return undefined;
    }

    let parsedDelta: ReturnType<typeof parseDelta>;
    try {
      parsedDelta = parseDelta(delta);
    } catch {
      return undefined;
    }

    const { baseFileName, fileName, hunks } = parsedDelta;
    if (
      baseFileName !== this.toFileName(this.baseId!) ||
      fileName !== this.toFileName(this.id)
    ) {
      return undefined;
    }

    const value = applyDelta(base, hunks);
    return value === undefined ? undefined : this.createDelta(base, value);
  }

  private readIncludes(): Array<SnapshotInclude> {
    if (this.serializer.applyIncludes === undefined) {
      return [];
    }

    return this.includeIds.map((id) => ({
      id: this.toFileName(id),
      value: this.readReferencedSnapshot(id),
    }));
  }

  /**
   * Expands snapshot references of the expected value, so that differences to the actual value are shown
   * without placeholders and deltas
   */
  private expandValues(
    values: MatcherValues,
    context: MatchContext,
  ): ExpandedMatcherValues {
    const { serializedActual, includes, base } = context;
    const expandedExpected = this.expandExpected(
      values.expected,
      includes,
      base,
    );

    if (expandedExpected === undefined) {
      return values;
    }

    return { actual: serializedActual, expected: expandedExpected };
  }

  private expandExpected(
    expected: string,
    includes: Array<SnapshotInclude>,
    base: string | undefined,
  ): string | undefined {
    const expectedWithoutMarker = removeMissingFileMarker(expected);
    const isMarked = expectedWithoutMarker !== expected;
    let expandedExpected = expectedWithoutMarker;

    if (base !== undefined) {
      let hunks: string;
      try {
        hunks = parseDelta(expectedWithoutMarker).hunks;
      } catch {
        return undefined;
      }

      const value = applyDelta(base, hunks);
      if (value === undefined) {
        return undefined;
      }

      expandedExpected = value;
    }

    if (this.serializer.expandIncludes !== undefined) {
      expandedExpected = this.serializer.expandIncludes(
        expandedExpected,
        includes,
      );
    }

    return isMarked ? addMissingFileMarker(expandedExpected) : expandedExpected;
  }

  /**
   * Reads the validation file of a referenced snapshot, expanding it if it is stored as delta
   */
  private readReferencedSnapshot(
    id: string,
    referencingIds: Array<string> = [this.id],
  ): string {
    if (referencingIds.includes(id)) {
      throw new Error(
        `Cyclic snapshot references: ${[...referencingIds, id].join(" -> ")}`,
      );
    }

    const filePath = path.join(this.validationDir, this.toFileName(id));
    if (fs.existsSync(filePath)) {
      return removeMissingFileMarker(readSnapshotFile(filePath));
    }

    const deltaFilePath = `${filePath}.${DELTA_FILE_EXTENSION}`;
    if (fs.existsSync(deltaFilePath)) {
      return this.expandDelta(id, deltaFilePath, [...referencingIds, id]);
    }

    throw new Error(
      `Missing validation file '${filePath}' of referenced snapshot '${id}'.`,
    );
  }

  private expandDelta(
    id: string,
    deltaFilePath: string,
    referencingIds: Array<string>,
  ): string {
    const delta = removeMissingFileMarker(readSnapshotFile(deltaFilePath));
    const { baseFileName, hunks } = parseDelta(delta);
    const baseId = this.toId(baseFileName, id);
    const base = this.readReferencedSnapshot(baseId, referencingIds);
    const value = applyDelta(base, hunks);

    if (value === undefined) {
      throw new Error(
        `Delta snapshot '${id}' does not apply to its base '${baseId}'. Update '${deltaFilePath}'.`,
      );
    }

    return value;
  }

  private toFileName(id: string): string {
    return `${id}.${this.serializer.fileExtension}`;
  }

  private toId(fileName: string, referencingId: string): string {
    const fileExtension = `.${this.serializer.fileExtension}`;
    if (!fileName.endsWith(fileExtension)) {
      throw new Error(
        `Base '${fileName}' of delta snapshot '${referencingId}' does not have file extension '${fileExtension}'.`,
      );
    }

    return fileName.slice(0, -fileExtension.length);
  }

  private createMatcherResult(
    values: MatcherValues,
    context: MatchContext,
  ): ValidationFileMatcherResult {
    const { actual, expected } = values;
    const { outputFilePath, validationFilePath } = this.filePaths;
    const isValidationFileMissing = this.isValidationFileMissing;
    const expandValues = (): ExpandedMatcherValues =>
      this.expandValues(values, context);
    let expanded: ExpandedMatcherValues | undefined;

    return {
      actual,
      expected,
      // expanded lazily, since values are only displayed if they differ
      get expanded() {
        expanded ??= expandValues();
        return expanded;
      },
      outputFilePath,
      validationFilePath,
      message: () =>
        isValidationFileMissing
          ? `Missing validation file '${validationFilePath}'`
          : this.buildMismatchMessage(values),
      writeFileSnapshots: () => this.writeFileSnapshots(values),
    };
  }

  private buildMismatchMessage(params: MatcherValues): string {
    const { outputFilePath, validationFilePath } = this.filePaths;
    const message = `Output file '${outputFilePath}'\ndoes not match validation file '${validationFilePath}'`;
    const missingIncludeIds = this.findMissingIncludeIds(params);

    if (missingIncludeIds.length === 0) {
      return message;
    }

    const formattedIds = missingIncludeIds.map((id) => `'${id}'`).join(", ");
    return `${message}\n\nIncluded snapshots ${formattedIds} were not found, their content may differ from the included snapshots.`;
  }

  private findMissingIncludeIds(params: MatcherValues): Array<string> {
    if (
      this.serializer.findIncludes === undefined ||
      this.baseId !== undefined
    ) {
      return [];
    }

    const actualIncludeIds = new Set(
      this.serializer.findIncludes(params.actual),
    );
    const expectedIncludeIds = new Set(
      this.serializer.findIncludes(params.expected),
    );
    return Array.from(expectedIncludeIds).filter(
      (id) => !actualIncludeIds.has(id),
    );
  }

  private writeFileSnapshots(matcherResult: MatcherValues): void {
    const { actual, expected } = matcherResult;
    const { outputFilePath, validationFilePath } = this.filePaths;

    writeSnapshotFile(outputFilePath, actual);

    if (this.isUpdate) {
      const validationFileData = this.isValidationFileMissing
        ? expected
        : actual;
      writeSnapshotFile(validationFilePath, validationFileData);
      this.validationFile = validationFileData;
    }
  }

  private resolveExpected(actual: string, base: string | undefined): string {
    if (this.validationFile === undefined) {
      return addMissingFileMarker(actual);
    }

    if (base === undefined) {
      return this.validationFile;
    }

    return this.reanchorDelta(this.validationFile, base) ?? this.validationFile;
  }
}
