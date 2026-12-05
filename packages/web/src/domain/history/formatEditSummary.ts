import { describeValue } from "@/domain/entries/describeValue.js";
import type { EditSummary } from "./EditSummary.js";
import type { EditSummaryWords } from "./EditSummaryWords.js";

/**
 * A change written out to be listed in the history and its tooltips: a value or a reference's file as `key: before →
 * after`, other changes in the words of the language.
 *
 * @param summary - The change.
 * @param words - Words of the language.
 * @returns The text.
 */
export function formatEditSummary(summary: EditSummary, words: EditSummaryWords): string {
  switch (summary.kind) {
    case "value":
      return `${summary.key}: ${summary.before === undefined ? "" : `${describeValue(summary.before)} → `}${describeValue(summary.after)}`;
    case "option":
      return `${summary.name}: ${summary.before === undefined ? "" : `${summary.before} → `}${summary.after}`;
    case "added":
      return words.addedSummary(summary.key);
    case "removed":
      return words.removedSummary(summary.keys);
    case "several":
      return words.severalSummary(summary.count);
    default: {
      const unreachable: never = summary;
      throw new TypeError(`Unknown change: ${JSON.stringify(unreachable)}`);
    }
  }
}
