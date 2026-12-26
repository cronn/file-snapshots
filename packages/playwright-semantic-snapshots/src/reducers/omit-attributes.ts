import type { AttributeKind } from "../types/attribute-kinds";
import { ATTRIBUTE_KINDS } from "../types/attribute-kinds";
import type { SnapshotReducer } from "../types/reducer";
import { attributesOf } from "../utils/compact";

import { mapElements } from "./factories";

/**
 * Creates a reducer which removes attributes of the specified kinds
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [omitAttributes(["extended"])],
 * });
 */
export function omitAttributes(kinds: Array<AttributeKind>): SnapshotReducer {
  const omittedKinds = new Set<string>(kinds);

  return mapElements((element) => ({
    ...element,
    attributes: Object.fromEntries(
      Object.entries(attributesOf(element)).filter(
        ([attributeName]) => !omittedKinds.has(kindOf(attributeName) ?? ""),
      ),
    ),
  }));
}

function kindOf(attributeName: string): AttributeKind | undefined {
  return Object.hasOwn(ATTRIBUTE_KINDS, attributeName)
    ? ATTRIBUTE_KINDS[attributeName as keyof typeof ATTRIBUTE_KINDS]
    : undefined;
}
