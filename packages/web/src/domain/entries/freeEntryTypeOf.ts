import { inferEntryType, isInterpolation, type WritableEntryType } from "@hydra-ui/core";

/**
 * Type of text typed for a key holding no value, null or `???`, guessed as the form adding a key guesses it: empty text
 * is null, and an interpolation is a string.
 *
 * @param text - Typed text.
 * @returns The type the text is saved as.
 */
export function freeEntryTypeOf(text: string): WritableEntryType {
  if (text.trim() === "") {
    return "null";
  }
  return isInterpolation(text) ? "string" : inferEntryType(text);
}
