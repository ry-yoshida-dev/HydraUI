import type { FilePathParts } from "./FilePathParts.js";

/**
 * Split a file path into its folder and file name.
 *
 * @param path - Path relative to the config directory, such as `model/vit.yaml`.
 * @returns The folder, with its trailing slash, and the file name.
 */
export function splitFilePath(path: string): FilePathParts {
  const slash: number = path.lastIndexOf("/");
  return { folder: path.slice(0, slash + 1), name: path.slice(slash + 1) };
}
