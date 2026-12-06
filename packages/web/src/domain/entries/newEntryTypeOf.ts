import { inferEntryType } from "@hydra-ui/core";

import { fitsNewEntryType } from "./fitsNewEntryType.js";
import type { NewEntryType } from "./NewEntryType.js";
import type { NewKeyInput } from "./NewKeyInput.js";

/**
 * Type a new key is added with: the one chosen while the value fits it, else the one the value reads as.
 *
 * @param input - What was typed and chosen.
 * @returns The type.
 */
export function newEntryTypeOf(input: NewKeyInput): NewEntryType {
  return input.chosenType !== undefined && fitsNewEntryType(input.valueText, input.chosenType)
    ? input.chosenType
    : inferEntryType(input.valueText);
}
