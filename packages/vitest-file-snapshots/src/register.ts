import type { VitestValidationFileMatchers } from "./matchers/types";

declare module "vitest" {
  interface Matchers<R, T> extends VitestValidationFileMatchers<R> {}
}

export { registerFileSnapshotMatchers } from "./matchers/register-matchers";
