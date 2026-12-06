import type { ConfigFileContent } from "@hydra-ui/core";

import type { FileRead } from "./FileRead.js";

/**
 * The read shown once the server answers with content of a file, such as the file as saved. Content of a file other
 * than the one shown, as of a save finishing after another file was opened, leaves the read as it is.
 *
 * @param previous - The read shown; undefined before any.
 * @param content - The content.
 * @returns The read to show.
 */
export function replacedReadOf(previous: FileRead | undefined, content: ConfigFileContent): FileRead | undefined {
  return previous?.path === content.path ? { path: content.path, state: { kind: "loaded", value: content } } : previous;
}
