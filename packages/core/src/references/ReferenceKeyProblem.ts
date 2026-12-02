import type { NewKeyProblem } from "../content/NewKeyProblem.js";

/**
 * Why a key cannot be given to a new reference: a problem any new key can have, or `reserved` for `_here_` and
 * `_global_`, which place the config without a key and are chosen as a {@link ReferenceDestination} instead.
 */
export type ReferenceKeyProblem = NewKeyProblem | "reserved";
