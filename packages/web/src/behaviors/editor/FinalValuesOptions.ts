import type { SessionSnapshot } from "@hydra-ui/core";

/**
 * Options of {@link useFinalValues}.
 */
export interface FinalValuesOptions {
  readonly snapshot: SessionSnapshot;
  /** File shown; undefined while none is read. */
  readonly path: string | undefined;
  /** Whether a save of the file is in flight. */
  readonly isSaving: boolean;
  /** Whether changes of the file wait to be saved. */
  readonly hasUnsaved: boolean;
  /** Whether the file was changed somewhere else since it was read. */
  readonly isChangedElsewhere: boolean;
  /** Whether the current config loads the file; false when it does not, undefined when not known. */
  readonly isInUse: boolean | undefined;
}
