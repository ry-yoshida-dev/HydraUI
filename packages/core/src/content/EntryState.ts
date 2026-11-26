/**
 * How a key of a draft differs from the saved file: not at all, with another value, or not saved yet.
 */
export type EntryState = "original" | "changed" | "added";
