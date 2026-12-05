import { WRITABLE_ENTRY_TYPES, type WritableEntryType } from "@hydra-ui/core";

/**
 * Type of a key being added: a value's, or a key holding keys.
 */
export type NewEntryType = WritableEntryType | "mapping";

/** Every type a key can be added with, in the order the form offers them. */
export const NEW_ENTRY_TYPES: readonly NewEntryType[] = [...WRITABLE_ENTRY_TYPES, "mapping"];
