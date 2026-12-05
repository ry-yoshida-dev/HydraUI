import type { FinalPlacement } from "./FinalPlacement.js";

/**
 * A place where a later config overrode a key of a file, as Hydra merged them.
 */
export interface FinalOverride extends FinalPlacement {
  /** Config path of the config that wrote the final value. */
  readonly writer: string;
  /** YAML file of that config relative to the config directory; `null` when it is not a file the composition loads. */
  readonly writerFile: string | null;
}
