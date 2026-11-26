import type { FileMappingEntry } from "./FileMappingEntry.js";
import type { FileValueEntry } from "./FileValueEntry.js";

/**
 * Key of a YAML file: one holding keys, or one holding a value.
 */
export type FileEntry = FileMappingEntry | FileValueEntry;
