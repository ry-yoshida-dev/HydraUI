import type { ConfigSession } from "@hydra-ui/core";

/**
 * What a {@link FileSaver} needs of a session: saving a file, and hearing of every file saved through it.
 */
export type SaveTarget = Pick<ConfigSession, "editFile" | "subscribeFileSaves">;
