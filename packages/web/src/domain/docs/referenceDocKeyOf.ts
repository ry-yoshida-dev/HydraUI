import type { ConfigReference, FileDoc } from "@hydra-ui/core";

/**
 * Key under which an explanation explains a reference: its key as written, such as `optional tracker`, or else its
 * identity, such as `tracker`, so that a heading may leave out the `optional` or `override` keyword.
 *
 * @param doc - The file's explanation.
 * @param reference - The reference.
 * @returns The key of the part explaining it, or its key as written when no part does.
 */
export function referenceDocKeyOf(doc: FileDoc | undefined, reference: ConfigReference): string {
  return doc !== undefined && !doc.sections.has(reference.key) && doc.sections.has(reference.identity) ? reference.identity : reference.key;
}
