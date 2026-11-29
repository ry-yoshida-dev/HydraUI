import { englishExplorerLabels } from "./englishExplorerLabels.js";
import type { ExplorerLabels } from "./ExplorerLabels.js";
import { japaneseExplorerLabels } from "./japaneseExplorerLabels.js";
import { detectPanelLanguage, type PanelLanguage } from "./PanelLanguage.js";

const EXPLORER_LABELS: Readonly<Record<PanelLanguage, ExplorerLabels>> = { en: englishExplorerLabels, ja: japaneseExplorerLabels };

/**
 * Text of the config explorer in a language, with entries replaced.
 *
 * @param language - Language of the text; defaults to the browser's language.
 * @param overrides - Entries replacing the language's text.
 * @returns The text.
 */
export function explorerLabelsOf(language: PanelLanguage | undefined, overrides: Partial<ExplorerLabels> | undefined): ExplorerLabels {
  return { ...EXPLORER_LABELS[language ?? detectPanelLanguage()], ...overrides };
}
