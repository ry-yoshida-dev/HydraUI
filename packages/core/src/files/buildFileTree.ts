import type { ConfigFile } from "../document/ConfigFile.js";
import { compareNames } from "./compareNames.js";
import type { FileTreeNode } from "./FileTreeNode.js";

interface MutableDirectory {
  readonly files: FileTreeNode[];
  readonly directories: Map<string, MutableDirectory>;
}

/**
 * Arrange the files of the config directory as the tree of directories they are in.
 *
 * @param files - Files with paths relative to the config directory, such as a document's `files`.
 * @returns Entries of the top of the config directory: files first, then directories, each sorted by name. A directory is
 * in use when any file below it is.
 */
export function buildFileTree(files: readonly ConfigFile[]): readonly FileTreeNode[] {
  const root: MutableDirectory = { files: [], directories: new Map() };
  for (const file of files) {
    const segments: readonly string[] = file.path.split("/").filter((segment: string) => segment !== "");
    const name: string | undefined = segments.at(-1);
    if (name === undefined) {
      continue;
    }
    let directory: MutableDirectory = root;
    for (const segment of segments.slice(0, -1)) {
      let child: MutableDirectory | undefined = directory.directories.get(segment);
      if (child === undefined) {
        child = { files: [], directories: new Map() };
        directory.directories.set(segment, child);
      }
      directory = child;
    }
    directory.files.push({ kind: "file", name, path: segments.join("/"), isInUse: file.isInUse });
  }
  return entriesOf(root, "");
}

function entriesOf(directory: MutableDirectory, path: string): readonly FileTreeNode[] {
  const files: FileTreeNode[] = [...directory.files].sort(byName);
  const directories: FileTreeNode[] = [...directory.directories.entries()]
    .map(([name, child]: [string, MutableDirectory]): FileTreeNode => {
      const childPath: string = path === "" ? name : `${path}/${name}`;
      const children: readonly FileTreeNode[] = entriesOf(child, childPath);
      return {
        kind: "directory",
        name,
        path: childPath,
        isInUse: children.some((entry: FileTreeNode) => entry.isInUse),
        children,
      };
    })
    .sort(byName);
  return [...files, ...directories];
}

function byName(left: FileTreeNode, right: FileTreeNode): number {
  return compareNames(left.name, right.name);
}
