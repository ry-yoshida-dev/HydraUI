import type { CommandLineOverride } from "./CommandLineOverride.js";

/**
 * Read an override written by the server.
 *
 * @param text - Override such as `detector/backbone=swin`, `+experiment=fast_preview` or `detector.input_size=320`.
 * @param groupKeys - Group keys of the document, which tell group overrides from value overrides.
 * @returns The override's parts.
 */
export function parseOverride(text: string, groupKeys: ReadonlySet<string>): CommandLineOverride {
  const prefix: string = /^(\+\+|\+|~)?/.exec(text)?.[0] ?? "";
  const operation: CommandLineOverride["operation"] =
    prefix === "++" ? "forceAdd" : prefix === "+" ? "add" : prefix === "~" ? "delete" : "set";
  const body: string = text.slice(prefix.length);
  const equals: number = body.indexOf("=");
  const key: string = equals === -1 ? body : body.slice(0, equals);
  return {
    text,
    operation,
    key,
    value: equals === -1 ? undefined : body.slice(equals + 1),
    target: groupKeys.has(key) || key.includes("/") ? "group" : "value",
  };
}
