import type { NewEntryType } from "./NewEntryType.js";

/**
 * What has been typed and chosen in the form adding a new key.
 */
export interface NewKeyInput {
  readonly key: string;
  readonly valueText: string;
  /** Type chosen instead of the one the value reads as; undefined while none is. */
  readonly chosenType: NewEntryType | undefined;
}
