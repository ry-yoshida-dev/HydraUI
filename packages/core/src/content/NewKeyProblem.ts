/**
 * Why a key cannot be added: it is empty, has characters a config path cannot hold, or is already there.
 */
export type NewKeyProblem = "empty" | "invalid" | "duplicate";
