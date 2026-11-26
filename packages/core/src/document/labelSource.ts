import type { ConfigSource } from "./ConfigSource.js";
import type { SourceLabel } from "./SourceLabel.js";

/**
 * Name a loaded config by its file and directory, and tell where its content goes when the directory does not.
 *
 * @param source - The config.
 * @returns The label.
 */
export function labelSource(source: ConfigSource): SourceLabel {
  const name: string = source.file?.split("/").at(-1) ?? source.configPath.split("/").at(-1) ?? source.configPath;
  if (source.group === null) {
    return { name, folder: "", placement: undefined };
  }
  const folder: string = `${source.group.split("/").at(-1) ?? source.group}/`;
  const impliedPackage: string = source.group.replaceAll("/", ".");
  return { name, folder, placement: source.package === impliedPackage ? undefined : source.package };
}
