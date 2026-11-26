import type { ConfigPanelLabels } from "./ConfigPanelLabels.js";
import { englishConfigPanelLabels } from "./englishConfigPanelLabels.js";
import { japaneseConfigPanelLabels } from "./japaneseConfigPanelLabels.js";

/**
 * Language of the panel text.
 */
export type PanelLanguage = "en" | "ja";

/**
 * Text of the panel per language, in the order the language switch lists them.
 */
export const CONFIG_PANEL_LABELS: Readonly<Record<PanelLanguage, ConfigPanelLabels>> = {
  en: englishConfigPanelLabels,
  ja: japaneseConfigPanelLabels,
};

/**
 * Name of each language in that language, as the language switch shows it.
 */
export const PANEL_LANGUAGE_NAMES: Readonly<Record<PanelLanguage, string>> = { en: "EN", ja: "JA" };

/**
 * The browser's most preferred language the panel has text for, otherwise English.
 *
 * @returns The language.
 */
export function detectPanelLanguage(): PanelLanguage {
  const preferred: readonly string[] = typeof navigator === "undefined" ? [] : navigator.languages;
  for (const tag of preferred) {
    const primary: string = tag.toLowerCase().split("-")[0] ?? "";
    if (primary === "en" || primary === "ja") {
      return primary;
    }
  }
  return "en";
}
