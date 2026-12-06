import { baseStyles } from "./baseStyles.js";

const TOKEN_DECLARATION: RegExp = /(--hui-[\w-]+)\s*:/g;

/**
 * Names of the `--hui-*` theme tokens a part's root declares, such as to carry the values in effect on one part over to
 * an element drawn outside it.
 */
export const themeTokenNames: readonly string[] = [
  ...new Set(Array.from(baseStyles.matchAll(TOKEN_DECLARATION), (match: RegExpExecArray) => match[1] ?? "")),
].filter((name: string) => name !== "");
