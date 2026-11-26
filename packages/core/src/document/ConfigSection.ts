import type { ConfigNode } from "./ConfigNode.js";

/**
 * Mapping of the composed config; the root section has the empty path.
 */
export interface ConfigSection {
  readonly kind: "section";
  readonly key: string;
  readonly path: string;
  readonly children: readonly ConfigNode[];
}
