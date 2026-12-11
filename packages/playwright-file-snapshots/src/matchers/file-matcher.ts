import type { ExpectMatcherUtils } from "@playwright/test";
import {
  type ExpectMatcherState,
  type MatcherReturnType,
  expect as baseExpect,
  test,
} from "@playwright/test";

import type {
  FilePathResolver,
  SnapshotSerializer,
  ValidationFileMatcherResult,
} from "@cronn/lib-file-snapshots";
import {
  ValidationFileMatcher,
  resolveNameAsFile,
  resolveSnapshotReference,
} from "@cronn/lib-file-snapshots";

import { ensureAbsolutePath } from "../utils/file";
import { waitForTimer } from "../utils/timer";

import {
  RepeatableSnapshot,
  StaticSnapshot,
  createSnapshotInstance,
} from "./snapshot";
import type {
  PlaywrightMatchValidationFileOptions,
  PlaywrightValidationFileMatcherConfig,
  SnapshotValue,
} from "./types";
import { MATCHER_STEP_TITLE, parseTestInfo, parseTestStepInfo } from "./utils";

const DEFAULT_UPDATE_DELAY = 250;

interface MatchValidationFileParams<TValue> {
  actual: SnapshotValue<TValue>;
  matcherName: string;
  serializer: SnapshotSerializer<TValue>;
  config: PlaywrightValidationFileMatcherConfig;
  options: PlaywrightMatchValidationFileOptions;
  matcherState: ExpectMatcherState;
}

export async function matchValidationFile<TValue>(
  params: MatchValidationFileParams<TValue>,
): Promise<MatcherReturnType> {
  const { matcherName, actual, serializer, config, options, matcherState } =
    params;
  const { timeout, isNot, utils } = matcherState;

  if (isNot) {
    throw new Error("Matcher negation is not supported");
  }

  const {
    validationDir = "data/test/validation",
    outputDir = "data/test/output",
    resolveFilePath: configuredFilePathResolver,
    updateDelay: configuredUpdateDelay,
    includes: configuredIncludes = [],
  } = config;
  const {
    name,
    resolveFilePath: localFilePathResolver,
    updateDelay: localUpdateDelay,
    includes = configuredIncludes,
    base,
  } = options;
  const resolveFilePath: FilePathResolver =
    localFilePathResolver ?? configuredFilePathResolver ?? resolveNameAsFile;

  return test.step(MATCHER_STEP_TITLE, async (stepTestInfo) => {
    const { rootDir, updateSnapshots } = await parseTestInfo(test.info());
    const resolverParams = parseTestStepInfo(stepTestInfo);
    const matcher = new ValidationFileMatcher({
      validationDir: ensureAbsolutePath(validationDir, rootDir),
      outputDir: ensureAbsolutePath(outputDir, rootDir),
      filePath: resolveFilePath({ ...resolverParams, name }),
      serializer,
      updateSnapshots,
      includes: includes.map((reference) =>
        resolveSnapshotReference(reference, resolverParams, resolveFilePath),
      ),
      base:
        base === undefined
          ? undefined
          : resolveSnapshotReference(base, resolverParams, resolveFilePath),
    });

    const testTimeout = options.timeout ?? timeout;
    const updateDelay = Math.min(
      testTimeout,
      localUpdateDelay ?? configuredUpdateDelay ?? DEFAULT_UPDATE_DELAY,
    );
    const snapshot = createSnapshotInstance(actual);

    if (matcher.isUpdate && snapshot instanceof RepeatableSnapshot) {
      await waitForTimer(updateDelay);
    }

    while (true) {
      const currentActual = await snapshot.getValue();
      const matcherResult = matcher.matchFileSnapshot(currentActual);

      let pass: boolean;

      try {
        baseExpect(matcherResult.actual).toBe(matcherResult.expected);
        pass = true;
      } catch {
        pass = false;
      }

      const skipRetry = matcher.isUpdate || snapshot instanceof StaticSnapshot;
      const stopRetry =
        pass ||
        (snapshot instanceof RepeatableSnapshot &&
          snapshot.isTimeoutExceeded(testTimeout));
      if (skipRetry || stopRetry) {
        matcherResult.writeFileSnapshots();
        return buildMatcherReturnType({
          matcherName,
          pass,
          matcherResult,
          utils,
        });
      }

      await snapshot.waitForNextRetry();
    }
  });
}

interface BuildMatcherReturnTypeParams {
  matcherName: string;
  pass: boolean;
  matcherResult: ValidationFileMatcherResult;
  utils: ExpectMatcherUtils;
}

function buildMatcherReturnType(
  params: BuildMatcherReturnTypeParams,
): MatcherReturnType {
  const { matcherName, pass, matcherResult, utils } = params;
  const { expanded } = matcherResult;

  return {
    name: matcherName,
    pass,
    message: () =>
      printParagraphs([
        utils.matcherHint(matcherName, "actual", ""),
        matcherResult.message(),
        utils.printDiffOrStringify(
          expanded.expected,
          expanded.actual,
          "Validation file",
          "Output file",
          false,
        ),
      ]),
    expected: expanded.expected,
    actual: expanded.actual,
  };
}

function printParagraphs(lines: Array<string>): string {
  return lines.join("\n\n");
}
