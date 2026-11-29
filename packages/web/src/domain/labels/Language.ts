/**
 * Language of the text HydraUI shows.
 */
export type Language = "en" | "ja";

/**
 * The most preferred language HydraUI has text for, otherwise English.
 *
 * @param preferred - Language tags in order of preference, such as `ja-JP`; defaults to the browser's.
 * @returns The language.
 */
export function detectLanguage(preferred: readonly string[] = browserLanguages()): Language {
  for (const tag of preferred) {
    const primary: string = tag.toLowerCase().split("-")[0] ?? "";
    if (primary === "en" || primary === "ja") {
      return primary;
    }
  }
  return "en";
}

function browserLanguages(): readonly string[] {
  return typeof navigator === "undefined" ? [] : navigator.languages;
}
