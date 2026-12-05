import type { OptionFile } from "./OptionFile.js";

const EXTENSION: string = ".yaml";

/**
 * File name of an option.
 *
 * @param option - The option, such as `vit`.
 * @returns Its file name, such as `vit.yaml`.
 */
export function optionFileNameOf(option: string): string {
  return `${option}${EXTENSION}`;
}

/**
 * Path of the file of an option of a group.
 *
 * @param folder - Folder of the group, relative to the config directory, such as a reference's folder path.
 * @param option - The option.
 * @returns The file path relative to the config directory, such as `model/vit.yaml`.
 */
export function optionFilePathOf(folder: string, option: string): string {
  return folder === "" ? optionFileNameOf(option) : `${folder}/${optionFileNameOf(option)}`;
}

/**
 * Folder and option of a file, the way a group names its files.
 *
 * @param path - File path relative to the config directory.
 * @returns The folder and the option, or undefined if the file is not a `.yaml` file.
 */
export function optionFileOf(path: string): OptionFile | undefined {
  if (!path.endsWith(EXTENSION)) {
    return undefined;
  }
  const folder: string = folderOf(path);
  return { folder, option: path.slice(folder === "" ? 0 : folder.length + 1, -EXTENSION.length) };
}

/**
 * Folder holding a path.
 *
 * @param path - Path relative to the config directory.
 * @returns The folder path; empty for the directory itself.
 */
export function folderOf(path: string): string {
  const slash: number = path.lastIndexOf("/");
  return slash < 0 ? "" : path.slice(0, slash);
}
