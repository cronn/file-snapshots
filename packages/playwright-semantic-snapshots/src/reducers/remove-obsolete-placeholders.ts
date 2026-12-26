import { attributesOf } from "../utils/compact";

import { mapElements } from "./factories";

/**
 * Removes the placeholder of a control with a value, because a placeholder is
 * only visible while the control is empty
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [removeObsoletePlaceholders],
 * });
 */
export const removeObsoletePlaceholders = mapElements((element) => {
  const { placeholder, value, ...attributes } = attributesOf(element);
  if (placeholder === undefined || value === undefined || value === "") {
    return element;
  }

  return { ...element, attributes: { ...attributes, value } };
});
