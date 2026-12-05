/**
 * Where a reference places the config it refers to, as Hydra works it out from the reference's group and package.
 */
export interface ReferenceTarget {
  /**
   * Level `path` starts from: `file` for the level the file listing the reference is merged at, `top` for the top of the
   * whole config, which a package starting with or holding `_global_` names.
   */
  readonly base: "file" | "top";
  /** Keys from that level to the config; empty when the config is merged into the level itself. */
  readonly path: readonly string[];
}
