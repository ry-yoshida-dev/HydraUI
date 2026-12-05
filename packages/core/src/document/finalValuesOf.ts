import type { ConfigDocument } from "./ConfigDocument.js";
import type { ConfigField } from "./ConfigField.js";
import type { ConfigNode } from "./ConfigNode.js";
import type { ConfigSource } from "./ConfigSource.js";
import type { FinalOverride } from "./FinalOverride.js";
import type { FinalPlacement } from "./FinalPlacement.js";
import type { FinalValue } from "./FinalValue.js";
import type { FinalValues } from "./FinalValues.js";

/** A place the file is loaded at. */
interface FileLoad {
  readonly configPath: string;
  readonly packageKeys: readonly string[];
}

/**
 * Compare the values a file writes with the config as composed. A key of the file lands at the package each loading of
 * the file places it at; there, the field names the config that wrote its final value. Another config than the file's
 * overrode the value; otherwise the value is the file's, and its interpolation or `???` tells whether it is resolved.
 *
 * @param document - The config as composed.
 * @param filePath - The file, relative to the config directory.
 * @returns The final value of each key of the file; none for a file the composition does not load.
 */
export function finalValuesOf(document: ConfigDocument, filePath: string): FinalValues {
  const loads: readonly FileLoad[] = loadsOf(document.sources, filePath);
  const files: ReadonlyMap<string, string | null> = filesByConfigPath(document.sources);
  return {
    of: (path: readonly string[]): FinalValue | undefined => {
      const placements: FinalPlacement[] = [];
      const overrides: FinalOverride[] = [];
      const seen: Set<string> = new Set<string>();
      for (const load of loads) {
        const keys: readonly string[] = [...load.packageKeys, ...path];
        const field: ConfigField | undefined = fieldAt(document.root, keys);
        // A file loaded twice at one package lands on the same field.
        if (field === undefined || seen.has(field.path)) {
          continue;
        }
        seen.add(field.path);
        placements.push({ keys, field });
        if (field.writer !== null && field.writer !== load.configPath) {
          overrides.push({ keys, field, writer: field.writer, writerFile: files.get(field.writer) ?? null });
        }
      }
      return placements.length === 0 ? undefined : finalValueOf(placements, overrides);
    },
  };
}

function finalValueOf(placements: readonly FinalPlacement[], overrides: readonly FinalOverride[]): FinalValue {
  if (overrides.length > 0) {
    return { kind: "overridden", overrides };
  }
  const unresolved: readonly FinalPlacement[] = placements.filter(
    (placement: FinalPlacement) => placement.field.resolutionError !== undefined,
  );
  if (unresolved.length > 0) {
    return { kind: "unresolved", placements: unresolved };
  }
  if (placements.some((placement: FinalPlacement) => placement.field.isMissing)) {
    return { kind: "missing" };
  }
  if (placements.some((placement: FinalPlacement) => placement.field.interpolation !== undefined)) {
    return { kind: "resolved", placements };
  }
  return { kind: "inEffect" };
}

function loadsOf(source: ConfigSource, filePath: string): readonly FileLoad[] {
  const own: readonly FileLoad[] =
    source.file === filePath
      ? [{ configPath: source.configPath, packageKeys: source.package === "" ? [] : source.package.split(".") }]
      : [];
  return [...own, ...source.children.flatMap((child: ConfigSource) => loadsOf(child, filePath))];
}

function filesByConfigPath(source: ConfigSource): ReadonlyMap<string, string | null> {
  const files: Map<string, string | null> = new Map<string, string | null>();
  const visit = (current: ConfigSource): void => {
    files.set(current.configPath, current.file);
    current.children.forEach(visit);
  };
  visit(source);
  return files;
}

function fieldAt(root: ConfigNode, keys: readonly string[]): ConfigField | undefined {
  let node: ConfigNode | undefined = root;
  for (const key of keys) {
    node = node.kind === "section" ? node.children.find((child: ConfigNode) => child.key === key) : undefined;
    if (node === undefined) {
      return undefined;
    }
  }
  return node.kind === "field" ? node : undefined;
}
