import type { Page } from "@playwright/test";
import { mergeExpects } from "@playwright/test";

import type { PlaywrightValidationFileMatcherConfig } from "@cronn/playwright-file-snapshots";
import { defineFileSnapshotMatchers } from "@cronn/playwright-file-snapshots";
import { setupSnapshotTest } from "@cronn/test-utils/playwright";

import { defineSemanticSnapshotMatchers } from "../playwright/matchers";
import type { SemanticSnapshotOptions } from "../playwright/snapshot";
import { rawSnapshot, semanticSnapshot } from "../playwright/snapshot";

const config: PlaywrightValidationFileMatcherConfig = {
  validationDir: "data/integration-test/validation",
  outputDir: "data/integration-test/output",
};

export const expect = mergeExpects(
  defineFileSnapshotMatchers(config),
  defineSemanticSnapshotMatchers(config),
);

export async function matchRawElementSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  const bodyLocator = await setupSnapshotTest(page, content);

  await expect(rawSnapshot(bodyLocator)).toMatchJsonFile();
}

export async function matchEmptyRawElementSnapshot(
  page: Page,
  content: string,
): Promise<void> {
  const bodyLocator = await setupSnapshotTest(page, content);

  await expect(rawSnapshot(bodyLocator)).resolves.toEqual([]);
}

export async function matchSemanticSnapshot(
  page: Page,
  content: string,
  options: SemanticSnapshotOptions,
): Promise<void> {
  const bodyLocator = await setupSnapshotTest(page, content);

  await expect(bodyLocator).toMatchSemanticSnapshotFile(options);
}

export async function semanticSnapshotOfContent(
  page: Page,
  content: string,
  options: SemanticSnapshotOptions,
): Promise<unknown> {
  const bodyLocator = await setupSnapshotTest(page, content);

  return await semanticSnapshot(bodyLocator, options);
}
