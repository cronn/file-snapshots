import type { ElementRole } from "../types/role";
import type { NodeSnapshot } from "../types/snapshot";
import { attributesOf, isElementOfRole } from "../utils/compact";

import { mapElements } from "./factories";

/** Roles of the options of a `<select>` */
const OPTION_ROLES: Array<ElementRole> = ["option", "group"];

/**
 * Removes the options of a collapsed combobox with a value, e.g. a `<select>`,
 * which only shows its value
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [removeCollapsedOptions],
 * });
 */
export const removeCollapsedOptions = mapElements((element) => {
  const { value, expanded } = attributesOf(element);
  if (
    !isElementOfRole(element, "combobox") ||
    value === undefined ||
    expanded === true
  ) {
    return element;
  }

  return {
    ...element,
    children: element.children.filter(
      (child: NodeSnapshot) => !isElementOfRole(child, OPTION_ROLES),
    ),
  };
});
