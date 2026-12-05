import type { FileDraft } from "@hydra-ui/core";

/**
 * One change to the keys of a file, made again on top of the file as saved until it is saved itself; throws a
 * `DraftRefusal` when it no longer fits.
 */
export type DraftChange = (draft: FileDraft) => FileDraft;
