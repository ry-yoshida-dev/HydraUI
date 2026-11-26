/**
 * Last name of a dotted `_target_`, such as `Swin` for `analyzer.backbones.Swin`.
 *
 * @param target - Import path of a class or function.
 * @returns The name after the last dot.
 */
export function shortTarget(target: string): string {
  return target.slice(target.lastIndexOf(".") + 1);
}
