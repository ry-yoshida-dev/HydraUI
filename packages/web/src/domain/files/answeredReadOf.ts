import type { FileRead } from "./FileRead.js";
import type { FileReadAnswer } from "./FileReadAnswer.js";

/**
 * The read shown once a read of a file answers. An answer no longer current is dropped, so that a slow read of a file
 * left never takes the place of the file shown since; content already shown of the same file is kept when asked.
 *
 * @param previous - The read shown; undefined before any.
 * @param answer - The answer.
 * @returns The read to show.
 */
export function answeredReadOf(previous: FileRead | undefined, answer: FileReadAnswer): FileRead | undefined {
  if (!answer.isCurrent) {
    return previous;
  }
  if (answer.shouldKeepShown && previous?.path === answer.path && previous.state.kind === "loaded") {
    return previous;
  }
  return { path: answer.path, state: answer.state };
}
