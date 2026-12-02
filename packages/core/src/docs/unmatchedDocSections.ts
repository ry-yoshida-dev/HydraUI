import type { DocSection } from "./DocSection.js";
import type { FileDoc } from "./FileDoc.js";

/**
 * Parts of an explanation whose headings name no key of the file, such as a misspelled key or a title written without
 * a code span (`## thresholds.iou Overlap`), so that they can be pointed out instead of never being shown.
 *
 * @param doc - The explanation.
 * @param keys - Paths of the file's keys joined with `.`, and keys of its references.
 * @returns The parts, in the order written.
 */
export function unmatchedDocSections(doc: FileDoc, keys: ReadonlySet<string>): readonly DocSection[] {
  return [...doc.sections.values()].filter((section: DocSection) => !keys.has(section.key));
}
