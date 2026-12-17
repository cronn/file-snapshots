import type { GenericElementSnapshot, SnapshotByRole } from "../types/snapshot";
import type { SnapshotTransformerContext } from "../types/transformer";
import type { CompactNode } from "../utils/compact";
import { isElementOfRole, isTextNode, textContentOf } from "../utils/compact";

import {
  isPlainElement,
  transformContent,
  uniqueKeys,
} from "./compact-shape-utils";

type DescriptionListEntry = [
  term: string,
  definitions: Array<GenericElementSnapshot>,
];

/**
 * Serializes a description list as an object keyed by term. Multiple
 * definitions of a term become an array, repeated terms are suffixed, e.g.
 * `"Color #2"`.
 *
 * Falls back to the default transformation when the structure is irregular,
 * e.g. for a term without definition, so that deviations remain visible.
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   transformers: { descriptionlist: compactDescriptionList },
 * });
 * // { "descriptionlist": { "Status": "Processing" } }
 */
export function compactDescriptionList(
  snapshot: SnapshotByRole<"descriptionlist">,
  context: SnapshotTransformerContext,
): unknown {
  const entries = resolveDescriptionListEntries(snapshot);
  const terms = entries && uniqueKeys(entries.map(([term]) => term));
  if (entries === undefined || terms === undefined) {
    return context.transform(snapshot);
  }

  return {
    descriptionlist: Object.fromEntries(
      entries.map(([, definitions], index): [string, unknown] => {
        const values = definitions.map((definition) =>
          transformContent(definition.children, "definition", context),
        );
        return [terms[index] ?? "", values.length === 1 ? values[0] : values];
      }),
    ),
  };
}

function resolveDescriptionListEntries(
  descriptionList: GenericElementSnapshot,
): Array<DescriptionListEntry> | undefined {
  if (
    !isPlainElement(descriptionList) ||
    descriptionList.children.length === 0
  ) {
    return undefined;
  }

  const entries: Array<DescriptionListEntry> = [];

  for (const child of descriptionList.children as Array<CompactNode>) {
    if (
      !isElementOfRole(child, ["term", "definition"]) ||
      !isPlainElement(child)
    ) {
      return undefined;
    }

    if (isElementOfRole(child, "term")) {
      const termChildren = child.children as Array<CompactNode>;
      if (!termChildren.every(isTextNode)) {
        return undefined;
      }

      entries.push([textContentOf(termChildren), []]);
      continue;
    }

    const currentEntry = entries.at(-1);
    if (currentEntry === undefined) {
      return undefined;
    }

    currentEntry[1].push(child);
  }

  const hasTermWithoutDefinition = entries.some(
    ([, definitions]) => definitions.length === 0,
  );

  return hasTermWithoutDefinition ? undefined : entries;
}
