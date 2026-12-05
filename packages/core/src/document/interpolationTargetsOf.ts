/** A node interpolation such as `${model.width}` or `${..score}`; resolver calls hold `:` and are skipped. */
const NODE_INTERPOLATION: RegExp = /(?<!\\)\$\{\s*([^${}:\s]+?)\s*\}/g;
/** The key `oc.select` reads, as in `${oc.select:tracker.is_enabled,false}`. */
const SELECT_KEY: RegExp = /(?<!\\)\$\{\s*oc\.select\s*:\s*([^${},\s]+)/g;
const BRACKET: RegExp = /\[\s*['"]?([^\]'"]*?)['"]?\s*\]/g;

/**
 * Keys an interpolation reads, the way the server finds dependencies: node interpolations wherever they appear, inside
 * resolver arguments too, and the key `oc.select` reads. Relative ones, such as `${.size}` for a sibling or `${..size}`
 * one level up, are read from the interpolated key.
 *
 * @param expression - The interpolation, such as `${model.width}` or `out/${name}`.
 * @param keys - Keys leading to the interpolated value in the config as composed.
 * @returns Dotted paths read, each once, in the order written; empty for an expression reading no key, such as a
 *   resolver call, and leaving out relative ones reaching above the top.
 */
export function interpolationTargetsOf(expression: string, keys: readonly string[]): readonly string[] {
  const targets: Set<string> = new Set<string>();
  const matches: readonly RegExpExecArray[] = [...expression.matchAll(NODE_INTERPOLATION), ...expression.matchAll(SELECT_KEY)].sort(
    (first: RegExpExecArray, second: RegExpExecArray) => first.index - second.index,
  );
  for (const match of matches) {
    const reference: string | undefined = match[1];
    const target: readonly string[] | undefined = reference === undefined ? undefined : absoluteOf(reference, keys);
    if (target !== undefined) {
      targets.add(target.join("."));
    }
  }
  return [...targets];
}

function absoluteOf(reference: string, keys: readonly string[]): readonly string[] | undefined {
  const dotted: string = reference.replace(BRACKET, ".$1");
  const relative: string = dotted.replace(/^\.+/, "");
  const depth: number = dotted.length - relative.length;
  const parts: readonly string[] = relative.split(".").filter((part: string) => part !== "");
  if (parts.length === 0) {
    return undefined;
  }
  if (depth === 0) {
    return parts;
  }
  const parent: readonly string[] = keys.slice(0, -1);
  if (depth - 1 > parent.length) {
    return undefined;
  }
  return [...parent.slice(0, parent.length - (depth - 1)), ...parts];
}
