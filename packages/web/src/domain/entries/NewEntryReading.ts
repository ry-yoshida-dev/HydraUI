import type { FileEntry, NewKeyProblem, WritableEntryType } from "@hydra-ui/core";

/**
 * What the form adding a new key adds: the key, or why it cannot, its name or its value.
 */
export type NewEntryReading =
  | { readonly kind: "entry"; readonly entry: FileEntry }
  | { readonly kind: "keyProblem"; readonly problem: NewKeyProblem }
  | { readonly kind: "invalidValue"; readonly type: WritableEntryType };
