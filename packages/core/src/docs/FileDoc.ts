import type { DocSection } from "./DocSection.js";

/**
 * Explanation of a YAML file, split into the part about the file and the parts about its keys.
 */
export interface FileDoc {
  /** Markdown before the first key's heading; null if there is none. */
  readonly overview: string | null;
  /** Part about each key, by its key; the first heading wins when a key has two. */
  readonly sections: ReadonlyMap<string, DocSection>;
}
