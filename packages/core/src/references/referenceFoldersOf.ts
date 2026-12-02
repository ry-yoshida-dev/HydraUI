import type { ConfigFile } from "../document/ConfigFile.js";
import { compareNames } from "../files/compareNames.js";
import type { ConfigReference } from "./ConfigReference.js";
import { isGroupName } from "./readDefaultsEntry.js";
import type { ReferenceFolder } from "./ReferenceFolder.js";

const EXTENSION: string = ".yaml";

/**
 * Options of every folder of the config directory: the names of the YAML files in it without `.yaml`. Build it once
 * per list of files and look folders up in it.
 *
 * @param files - Files of the config directory, such as a document's `files`.
 * @returns The sorted names by folder path relative to the config directory; folders without YAML files are absent.
 */
export function optionsByFolderOf(files: readonly ConfigFile[]): ReadonlyMap<string, readonly string[]> {
  const options: Map<string, string[]> = new Map();
  for (const file of files) {
    if (!file.path.endsWith(EXTENSION)) {
      continue;
    }
    const folder: string = folderOf(file.path);
    const name: string = file.path.slice(folder === "" ? 0 : folder.length + 1, -EXTENSION.length);
    const names: string[] | undefined = options.get(folder);
    if (names === undefined) {
      options.set(folder, [name]);
    } else {
      names.push(name);
    }
  }
  for (const names of options.values()) {
    names.sort(compareNames);
  }
  return options;
}

/**
 * Folders a YAML file can refer to: the folders right below the file's own folder that hold YAML files, since a group
 * in a defaults list is found relative to the folder of the file listing it. Folders whose names cannot be written as
 * a group, such as ones with spaces, are left out.
 *
 * @param optionsByFolder - Options of every folder, from {@link optionsByFolderOf}.
 * @param filePath - The file referring, relative to the config directory.
 * @param takenNames - Names the file already uses, such as a draft's `takenNames`.
 * @returns The folders, sorted by name.
 */
export function referenceFoldersOf(
  optionsByFolder: ReadonlyMap<string, readonly string[]>,
  filePath: string,
  takenNames: ReadonlySet<string>,
): readonly ReferenceFolder[] {
  const base: string = folderOf(filePath);
  return [...optionsByFolder]
    .filter(([path]: [string, readonly string[]]) => path !== base && folderOf(path) === base)
    .map(([path, options]: [string, readonly string[]]): ReferenceFolder => {
      const name: string = path.slice(base === "" ? 0 : base.length + 1);
      return { name, path, options, isTaken: takenNames.has(name) };
    })
    .filter((folder: ReferenceFolder) => isGroupName(folder.name))
    .sort((left: ReferenceFolder, right: ReferenceFolder) => compareNames(left.name, right.name));
}

/**
 * Folder of a reference's group, relative to the config directory.
 *
 * @param filePath - The file holding the reference.
 * @param reference - The reference.
 * @returns The folder path.
 */
export function referenceFolderPathOf(filePath: string, reference: ConfigReference): string {
  if (reference.group.startsWith("/")) {
    return reference.group.slice(1);
  }
  const base: string = folderOf(filePath);
  return base === "" ? reference.group : `${base}/${reference.group}`;
}

function folderOf(path: string): string {
  const slash: number = path.lastIndexOf("/");
  return slash < 0 ? "" : path.slice(0, slash);
}
