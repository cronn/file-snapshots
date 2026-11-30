import { defineConfig } from "@playwright/test";

import { playwrightConfig } from "@cronn/shared-configs/playwright";

/**
 * The `test:integration:*` scripts run concurrently, and Playwright clears its
 * output directories on every run. Each script therefore writes to its own
 * subdirectory, named after the running script (`npm_lifecycle_event`).
 */
const INTEGRATION_VARIANT = process.env.npm_lifecycle_event?.match(
  /^test:integration:(?<variant>.+)$/,
)?.groups?.variant;

export default defineConfig(
  playwrightConfig(
    INTEGRATION_VARIANT !== undefined
      ? {
          outputDir: `test-results/${INTEGRATION_VARIANT}`,
          reporter: [
            [
              "html",
              { outputFolder: `playwright-report/${INTEGRATION_VARIANT}` },
            ],
          ],
        }
      : undefined,
  ),
);
