import type { ReferenceDestination, ReferenceFolder, ReferenceKeyProblem } from "@hydra-ui/core";

/**
 * The reference the form adding one would add, see {@link referenceChoiceOf}.
 */
export interface ReferenceChoice {
  /** Folder of the file referred to; undefined where there is none to refer to. */
  readonly folder: ReferenceFolder | undefined;
  /** File referred to, without `.yaml`; undefined where the folder has none. */
  readonly option: string | undefined;
  /** Key shown in its box: the one typed, else the folder's name. */
  readonly key: string;
  readonly destination: ReferenceDestination;
  /** Why the key cannot be used, for a reference written under a key. */
  readonly keyProblem: ReferenceKeyProblem | undefined;
  /** Whether the reference can be added. */
  readonly canAdd: boolean;
}
