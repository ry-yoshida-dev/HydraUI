import type { ConfigFile } from "../document/ConfigFile.js";
import type { ConfigReference } from "./ConfigReference.js";
import type { ReferenceFolder } from "./ReferenceFolder.js";

const EXTENSION: string = ".yaml";

/**
 * Folders a YAML file can refer to: the folders right below the file's own folder that hold YAML files, since a group
 * in a defaults list is found relative to the folder of the file listing it.
 *
 * @param files - Files of the config directory, such as a document's `files`.
 * @param filePath - The file referring, relative to the config directory.
 * @param takenNames - Keys at the top of the file and names of its references.
 * @returns The folders, sorted by name.
 */
export function referenceFoldersOf(
  files: readonly ConfigFile[],
  filePath: string,
  takenNames: ReadonlySet<string>,
): readonly ReferenceFolder[] {
  const base: string = folderOf(filePath);
  const options: ReadonlyMap<string, readonly string[]> = optionsByFolder(files);
  return [...options]
    .filter(([path]) => path !== base && folderOf(path) === base)
    .map(([path, names]): ReferenceFolder => {
      const name: string = path.slice(base === "" ? 0 : base.length + 1);
      return { name, path, options: names, isTaken: takenNames.has(name) };
    })
    .sort((left: ReferenceFolder, right: ReferenceFolder) => left.name.localeCompare(right.name));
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

/**
 * File names of a folder without `.yaml`.
 *
 * @param files - Files of the config directory.
 * @param folderPath - Folder relative to the config directory.
 * @returns The names, sorted; none if the folder holds no YAML file.
 */
export function folderOptionsOf(files: readonly ConfigFile[], folderPath: string): readonly string[] {
  return optionsByFolder(files).get(folderPath) ?? [];
}

function optionsByFolder(files: readonly ConfigFile[]): ReadonlyMap<string, readonly string[]> {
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
    names.sort((left: string, right: string) => left.localeCompare(right));
  }
  return options;
}

function folderOf(path: string): string {
  const slash: number = path.lastIndexOf("/");
  return slash < 0 ? "" : path.slice(0, slash);
}
