import type { ConfigSession } from "@hydra-ui/core";

/**
 * What an {@link EditHistoryRunner} needs of a session: reading a file and saving it.
 */
export type HistoryTarget = Pick<ConfigSession, "readFile" | "editFile">;
