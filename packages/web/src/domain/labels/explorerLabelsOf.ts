import { englishExplorerLabels } from "./englishExplorerLabels.js";
import type { ExplorerLabels } from "./ExplorerLabels.js";
import { japaneseExplorerLabels } from "./japaneseExplorerLabels.js";
import { detectLanguage, type Language } from "./Language.js";

const EXPLORER_LABELS: Readonly<Record<Language, ExplorerLabels>> = { en: englishExplorerLabels, ja: japaneseExplorerLabels };

// Text this function made, which a part handed it by the explorer takes as it is instead of merging it again.
const MERGED: WeakSet<object> = new WeakSet();

/**
 * Text of the config explorer in a language, with entries replaced. Text this function returned is returned as it is,
 * so that parts given the explorer's text do not merge it again.
 *
 * @param language - Language of the text; defaults to the browser's language.
 * @param overrides - Entries replacing the language's text, or text this function returned.
 * @returns The text.
 */
export function explorerLabelsOf(language: Language | undefined, overrides: Partial<ExplorerLabels> | undefined): ExplorerLabels {
  if (overrides !== undefined && isMerged(overrides)) {
    return overrides;
  }
  const merged: ExplorerLabels = { ...EXPLORER_LABELS[language ?? detectLanguage()], ...overrides };
  MERGED.add(merged);
  return merged;
}

function isMerged(overrides: Partial<ExplorerLabels>): overrides is ExplorerLabels {
  return MERGED.has(overrides);
}
