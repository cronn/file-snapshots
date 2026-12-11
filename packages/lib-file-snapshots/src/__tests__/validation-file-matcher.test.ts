import path from "node:path";
import { type TestContext, describe, expect, test } from "vitest";

import { ValidationFileMatcher } from "../matcher/validation-file-matcher";
import { JsonSerializer } from "../serializers/json-serializer";
import { TextSerializer } from "../serializers/text-serializer";
import type {
  ExpandedMatcherValues,
  UpdateSnapshotsType,
  ValidationFileMatcherConfig,
  ValidationFileMatcherResult,
} from "../types/matcher";
import {
  addMissingFileMarker,
  normalizeFileName,
  readSnapshotFile,
  writeSnapshotFile,
} from "../utils/file";
import {
  FailingSerializer,
  SNAPSHOTS_DIR,
  createTmpDir,
  normalizePath,
  resolveTestContext,
} from "../utils/test";

async function snapshotMatcherResult(
  context: TestContext,
  matcherResult: ValidationFileMatcherResult,
  tmpDir?: string,
): Promise<void> {
  const {
    actual,
    expected,
    expanded,
    outputFilePath,
    validationFilePath,
    message,
  } = matcherResult;
  const { testFileName, testName } = resolveTestContext(context);
  const normalizedTestName = normalizeFileName(testName);
  const normalizedMessage = normalizePath(message(), tmpDir);
  const normalizedOutputFilePath = normalizePath(outputFilePath, tmpDir);
  const normalizedValidationFilePath = normalizePath(
    validationFilePath,
    tmpDir,
  );

  const aggregatedSnapshot = `
# message
> ${normalizedMessage}

# actual
${codeBlock(actual)}

# expected
${codeBlock(expected)}
${expandedBlock(matcherResult, expanded)}
# output file
${normalizedOutputFilePath}
${optionalFileBlock(outputFilePath)}

# validation file
${normalizedValidationFilePath}
${optionalFileBlock(validationFilePath)}
`;

  const snapshotFilePath = path.join(
    ".",
    SNAPSHOTS_DIR,
    testFileName,
    `${normalizedTestName}.md`,
  );
  await expect(aggregatedSnapshot).toMatchFileSnapshot(snapshotFilePath);
}

function expandedBlock(
  values: Pick<ValidationFileMatcherResult, "actual" | "expected">,
  expanded: ExpandedMatcherValues,
): string {
  if (
    expanded.actual === values.actual &&
    expanded.expected === values.expected
  ) {
    return "";
  }

  return `
# expanded actual
${codeBlock(expanded.actual)}

# expanded expected
${codeBlock(expanded.expected)}
`;
}

function codeBlock(value: string): string {
  return ["```", value, "```"].join("\n");
}

function optionalFileBlock(filePath: string): string {
  try {
    const fileContents = readSnapshotFile(filePath);
    return codeBlock(fileContents);
  } catch {
    return "> File does not exist.";
  }
}

function persistentSnapshotDirs(): Pick<
  ValidationFileMatcherConfig<unknown>,
  "validationDir" | "outputDir"
> {
  return {
    validationDir: "data/test/validation",
    outputDir: "data/test/output",
  };
}

function temporarySnapshotDirs(
  tmpDir: string,
): Pick<ValidationFileMatcherConfig<unknown>, "validationDir" | "outputDir"> {
  return {
    validationDir: path.join(tmpDir, "validation"),
    outputDir: path.join(tmpDir, "output"),
  };
}

test("when validation file is missing, creates validation file with marker", async (context) => {
  const tmpDir = createTmpDir();

  const matcher = new ValidationFileMatcher({
    ...temporarySnapshotDirs(tmpDir),
    filePath: "src/tests/feature/test",
    serializer: new TextSerializer(),
  });
  expect(matcher.isValidationFileMissing).toBe(true);
  expect(matcher.isUpdate).toBe(true);

  const matcherResult = matcher.matchFileSnapshot("value");
  matcherResult.writeFileSnapshots();

  await snapshotMatcherResult(context, matcherResult, tmpDir);
});

test("when validation file exists, does not recreate validation file", async (context) => {
  const matcher = new ValidationFileMatcher({
    ...persistentSnapshotDirs(),
    filePath: "src/tests/feature/test",
    serializer: new JsonSerializer(),
  });
  expect(matcher.isValidationFileMissing).toBe(false);
  expect(matcher.isUpdate).toBe(false);

  const matcherResult = matcher.matchFileSnapshot(["value"]);
  matcherResult.writeFileSnapshots();

  await snapshotMatcherResult(context, matcherResult);
});

test("when serializer does not support value, throws error", () => {
  expect(() =>
    new ValidationFileMatcher({
      ...persistentSnapshotDirs(),
      filePath: "src/tests/feature.test.ts",
      serializer: new FailingSerializer(),
    }).matchFileSnapshot(["value"]),
  ).toThrowError();
});

test.for(["all", "missing"] as const)(
  "when update type is '%s', creates validation file with marker",
  async (updateType: UpdateSnapshotsType, context: TestContext) => {
    const tmpDir = createTmpDir();

    const matcher = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "src/tests/feature/test",
      serializer: new TextSerializer(),
      updateSnapshots: updateType,
    });
    expect(matcher.isValidationFileMissing).toBe(true);
    expect(matcher.isUpdate).toBe(true);

    const matcherResult = matcher.matchFileSnapshot("value");
    matcherResult.writeFileSnapshots();

    await snapshotMatcherResult(context, matcherResult, tmpDir);
  },
);

test("when update type is 'none', does not create validation file", async (context) => {
  const tmpDir = createTmpDir();

  const matcher = new ValidationFileMatcher({
    ...temporarySnapshotDirs(tmpDir),
    filePath: "src/tests/feature/test",
    serializer: new TextSerializer(),
    updateSnapshots: "none",
  });
  expect(matcher.isValidationFileMissing).toBe(true);
  expect(matcher.isUpdate).toBe(false);

  const matcherResult = matcher.matchFileSnapshot("value");
  matcherResult.writeFileSnapshots();

  expect(matcher.isValidationFileMissing).toBe(true);
  await snapshotMatcherResult(context, matcherResult, tmpDir);
});

test("when update type is 'all', updates validation file", async (context) => {
  const tmpDir = createTmpDir();

  const matcher = new ValidationFileMatcher({
    ...temporarySnapshotDirs(tmpDir),
    filePath: "src/tests/feature/test",
    serializer: new TextSerializer(),
    updateSnapshots: "all",
  });

  const initialMatcherResult = matcher.matchFileSnapshot("initial value");
  initialMatcherResult.writeFileSnapshots();

  expect(matcher.isValidationFileMissing).toBe(false);
  expect(matcher.isUpdate).toBe(true);

  const changedMatcherResult = matcher.matchFileSnapshot("changed value");
  changedMatcherResult.writeFileSnapshots();

  await snapshotMatcherResult(context, changedMatcherResult, tmpDir);
});

test.for(["missing", "none"] as const)(
  "when update type is '%s', does not update validation file",
  async (updateType: UpdateSnapshotsType, context) => {
    const matcher = new ValidationFileMatcher({
      ...persistentSnapshotDirs(),
      filePath: `src/tests/update-type-${updateType}`,
      serializer: new TextSerializer(),
      updateSnapshots: updateType,
    });
    expect(matcher.isValidationFileMissing).toBe(false);
    expect(matcher.isUpdate).toBe(false);

    const changedMatcherResult = matcher.matchFileSnapshot("changed value");
    changedMatcherResult.writeFileSnapshots();

    await snapshotMatcherResult(context, changedMatcherResult);
  },
);

test("when snapshot has no references, expanded values equal actual and expected values", () => {
  const matcherResult = new ValidationFileMatcher({
    ...temporarySnapshotDirs(createTmpDir()),
    filePath: "test",
    serializer: new JsonSerializer(),
  }).matchFileSnapshot({ value: "actual" });

  expect(matcherResult.expanded).toStrictEqual({
    actual: matcherResult.actual,
    expected: matcherResult.expected,
  });
});

function writeValidationFile(
  tmpDir: string,
  fileName: string,
  data: string,
): void {
  writeSnapshotFile(path.join(tmpDir, "validation", fileName), data);
}

const HEADER = { banner: "Header" };

describe("include", () => {
  test("replaces included snapshots with placeholders", async (context) => {
    const tmpDir = createTmpDir();
    writeValidationFile(
      tmpDir,
      "__global__/header.json",
      '{"banner":"Header"}',
    );

    const matcher = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "src/tests/feature/test",
      serializer: new JsonSerializer(),
      includes: ["__global__/header"],
    });
    const matcherResult = matcher.matchFileSnapshot([HEADER, "main"]);
    matcherResult.writeFileSnapshots();

    await snapshotMatcherResult(context, matcherResult, tmpDir);
  });

  test("ignores missing file marker of included snapshots", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(
      tmpDir,
      "header.json",
      addMissingFileMarker('{"banner":"Header"}'),
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "test",
      serializer: new JsonSerializer(),
      includes: ["header"],
    }).matchFileSnapshot([HEADER]);

    expect(JSON.parse(matcherResult.actual)).toStrictEqual([
      { $include: "header.json" },
    ]);
  });

  test("ignores snapshot itself", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "header.json", '{"banner":"Header"}');

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "header",
      serializer: new JsonSerializer(),
      includes: ["header"],
    }).matchFileSnapshot(HEADER);

    expect(JSON.parse(matcherResult.actual)).toStrictEqual(HEADER);
  });

  test("ignores includes for serializers without include support", () => {
    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(createTmpDir()),
      filePath: "test",
      serializer: new TextSerializer(),
      includes: ["missing"],
    }).matchFileSnapshot("value");

    expect(matcherResult.actual).toBe("value\n");
  });

  test("when validation file of included snapshot is missing, throws error", () => {
    const matcher = new ValidationFileMatcher({
      ...temporarySnapshotDirs(createTmpDir()),
      filePath: "test",
      serializer: new JsonSerializer(),
      includes: ["missing"],
    });

    expect(() => matcher.matchFileSnapshot([HEADER])).toThrowError(
      /^Missing validation file '.+' of referenced snapshot 'missing'\.$/,
    );
  });

  test("when included snapshot is not found, reports it in message", async (context) => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "header.json", '{"banner":"Header"}');
    writeValidationFile(
      tmpDir,
      "test.json",
      new JsonSerializer().serialize([{ $include: "header.json" }]),
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "test",
      serializer: new JsonSerializer(),
      includes: ["header"],
    }).matchFileSnapshot([{ banner: "Changed header" }]);

    await snapshotMatcherResult(context, matcherResult, tmpDir);
  });
  test("expands placeholders of other included snapshots in expanded expected value", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "header.json", '{"banner":"Header"}');
    writeValidationFile(
      tmpDir,
      "test.json",
      new JsonSerializer().serialize([
        { $include: "header.json" },
        { $include: "other.json" },
      ]),
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "test",
      serializer: new JsonSerializer(),
      includes: ["header"],
    }).matchFileSnapshot([HEADER]);

    expect(JSON.parse(matcherResult.expanded.expected)).toStrictEqual([
      HEADER,
      { $include: "other.json" },
    ]);
    expect(JSON.parse(matcherResult.expanded.actual)).toStrictEqual([HEADER]);
  });

  test("when validation file is missing, expands placeholders of expected value with marker", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "header.json", '{"banner":"Header"}');

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "test",
      serializer: new JsonSerializer(),
      includes: ["header"],
    }).matchFileSnapshot([HEADER]);

    expect(matcherResult.expanded.expected).toBe(
      addMissingFileMarker(matcherResult.expanded.actual),
    );
  });
});

describe("base", () => {
  test("stores snapshot as delta of base", async (context) => {
    const tmpDir = createTmpDir();
    writeValidationFile(
      tmpDir,
      "src/tests/feature/initial.txt",
      "first\nsecond\n",
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "src/tests/feature/changed",
      serializer: new TextSerializer(),
      base: "src/tests/feature/initial",
    }).matchFileSnapshot("first\nchanged");
    matcherResult.writeFileSnapshots();

    await snapshotMatcherResult(context, matcherResult, tmpDir);
  });

  test("when snapshot equals base, stores delta without hunks", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", "value\n");

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "reset",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("value");

    expect(matcherResult.actual).toBe("--- initial.txt\n+++ reset.txt\n");
  });

  test("ignores missing file marker of base", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", addMissingFileMarker("value\n"));

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "reset",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("value");

    expect(matcherResult.actual).toBe("--- initial.txt\n+++ reset.txt\n");
  });

  test("expands base stored as delta", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", "first\nsecond\n");
    writeValidationFile(
      tmpDir,
      "changed.txt.diff",
      "--- initial.txt\n+++ changed.txt\n@@ -1,2 +1,2 @@\n first\n-second\n+changed\n",
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "reset",
      serializer: new TextSerializer(),
      base: "changed",
    }).matchFileSnapshot("first\nchanged");

    expect(matcherResult.actual).toBe("--- changed.txt\n+++ reset.txt\n");
  });

  test("applies includes before creating delta", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "header.json", '{"banner":"Header"}');
    writeValidationFile(
      tmpDir,
      "initial.json",
      new JsonSerializer().serialize([{ $include: "header.json" }]),
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "reset",
      serializer: new JsonSerializer(),
      includes: ["header"],
      base: "initial",
    }).matchFileSnapshot([HEADER]);

    expect(matcherResult.actual).toBe("--- initial.json\n+++ reset.json\n");
  });

  test("when lines of base have shifted, matches delta with recreated line numbers", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", "added\nfirst\nsecond\n");
    writeValidationFile(
      tmpDir,
      "changed.txt.diff",
      "--- initial.txt\n+++ changed.txt\n@@ -1,2 +1,2 @@\n first\n-second\n+changed\n",
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "changed",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("added\nfirst\nchanged");

    expect(matcherResult.actual).toBe(
      "--- initial.txt\n+++ changed.txt\n@@ -1,3 +1,3 @@\n added\n first\n-second\n+changed\n",
    );
    expect(matcherResult.expected).toBe(matcherResult.actual);
  });

  test("when context lines of base have changed, does not match delta", async (context) => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", "other\nsecond\n");
    writeValidationFile(
      tmpDir,
      "changed.txt.diff",
      "--- initial.txt\n+++ changed.txt\n@@ -1,2 +1,2 @@\n first\n-second\n+changed\n",
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "changed",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("other\nchanged");

    await snapshotMatcherResult(context, matcherResult, tmpDir);
  });

  test("when delta refers to other base, does not recreate delta", () => {
    const tmpDir = createTmpDir();
    const delta = "--- other.txt\n+++ changed.txt\n";
    writeValidationFile(tmpDir, "initial.txt", "value\n");
    writeValidationFile(tmpDir, "changed.txt.diff", delta);

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "changed",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("value");

    expect(matcherResult.expected).toBe(delta);
  });

  test("when delta has missing file marker, does not recreate delta", () => {
    const tmpDir = createTmpDir();
    const delta = addMissingFileMarker("--- initial.txt\n+++ changed.txt\n");
    writeValidationFile(tmpDir, "initial.txt", "value\n");
    writeValidationFile(tmpDir, "changed.txt.diff", delta);

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "changed",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("value");

    expect(matcherResult.expected).toBe(delta);
  });

  test("when delta differs, expands delta of expected value", async (context) => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", "first\nsecond\n");
    writeValidationFile(
      tmpDir,
      "changed.txt.diff",
      "--- initial.txt\n+++ changed.txt\n@@ -1,2 +1,2 @@\n first\n-second\n+changed\n",
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "changed",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("first\nother");

    await snapshotMatcherResult(context, matcherResult, tmpDir);
  });

  test("expands delta and placeholders of expected value", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "header.json", '{"banner":"Header"}');
    writeValidationFile(
      tmpDir,
      "initial.json",
      new JsonSerializer().serialize([{ $include: "header.json" }]),
    );
    writeValidationFile(
      tmpDir,
      "reset.json.diff",
      "--- initial.json\n+++ reset.json\n",
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "reset",
      serializer: new JsonSerializer(),
      includes: ["header"],
      base: "initial",
    }).matchFileSnapshot([{ banner: "Changed header" }]);

    expect(JSON.parse(matcherResult.expanded.expected)).toStrictEqual([HEADER]);
    expect(JSON.parse(matcherResult.expanded.actual)).toStrictEqual([
      { banner: "Changed header" },
    ]);
  });

  test("when delta of expected value does not apply, does not expand values", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", "other\nsecond\n");
    writeValidationFile(
      tmpDir,
      "changed.txt.diff",
      "--- initial.txt\n+++ changed.txt\n@@ -1,2 +1,2 @@\n first\n-second\n+changed\n",
    );

    const matcherResult = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "changed",
      serializer: new TextSerializer(),
      base: "initial",
    }).matchFileSnapshot("other\nchanged");

    expect(matcherResult.expanded).toStrictEqual({
      actual: matcherResult.actual,
      expected: matcherResult.expected,
    });
  });

  test("when base is snapshot itself, throws error", () => {
    expect(
      () =>
        new ValidationFileMatcher({
          ...temporarySnapshotDirs(createTmpDir()),
          filePath: "test",
          serializer: new TextSerializer(),
          base: "test",
        }),
    ).toThrowError("Snapshot 'test' cannot be its own base.");
  });

  test("when validation file of base is missing, throws error", () => {
    const matcher = new ValidationFileMatcher({
      ...temporarySnapshotDirs(createTmpDir()),
      filePath: "test",
      serializer: new TextSerializer(),
      base: "missing",
    });

    expect(() => matcher.matchFileSnapshot("value")).toThrowError(
      /^Missing validation file '.+' of referenced snapshot 'missing'\.$/,
    );
  });

  test("when bases are cyclic, throws error", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(
      tmpDir,
      "first.txt.diff",
      "--- second.txt\n+++ first.txt\n",
    );
    writeValidationFile(
      tmpDir,
      "second.txt.diff",
      "--- first.txt\n+++ second.txt\n",
    );

    const matcher = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "test",
      serializer: new TextSerializer(),
      base: "first",
    });

    expect(() => matcher.matchFileSnapshot("value")).toThrowError(
      "Cyclic snapshot references: test -> first -> second -> first",
    );
  });

  test("when base of delta has other file extension, throws error", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(
      tmpDir,
      "changed.txt.diff",
      "--- initial.md\n+++ changed.txt\n",
    );

    const matcher = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "test",
      serializer: new TextSerializer(),
      base: "changed",
    });

    expect(() => matcher.matchFileSnapshot("value")).toThrowError(
      "Base 'initial.md' of delta snapshot 'changed' does not have file extension '.txt'.",
    );
  });

  test("when delta of base does not apply, throws error", () => {
    const tmpDir = createTmpDir();
    writeValidationFile(tmpDir, "initial.txt", "other\n");
    writeValidationFile(
      tmpDir,
      "changed.txt.diff",
      "--- initial.txt\n+++ changed.txt\n@@ -1,1 +1,1 @@\n-first\n+changed\n",
    );

    const matcher = new ValidationFileMatcher({
      ...temporarySnapshotDirs(tmpDir),
      filePath: "test",
      serializer: new TextSerializer(),
      base: "changed",
    });

    expect(() => matcher.matchFileSnapshot("value")).toThrowError(
      /^Delta snapshot 'changed' does not apply to its base 'initial'\./,
    );
  });
});
