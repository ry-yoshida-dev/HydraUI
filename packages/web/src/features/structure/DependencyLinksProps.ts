import type { DependencyLink } from "@hydra-ui/core";

import type { DependencyRole } from "@/domain/structure/DependencyRole.js";
import type { NodeBox } from "@/domain/structure/NodeBox.js";

/**
 * Props of {@link DependencyLinks}.
 */
export interface DependencyLinksProps {
  readonly links: readonly DependencyLink[];
  /** Box of each config path on the map; links to configs without a box are not drawn. */
  readonly boxes: ReadonlyMap<string, NodeBox>;
  /** Role of a link toward the chosen config; links without one are drawn faintly. */
  readonly roleOf: (link: DependencyLink) => DependencyRole | undefined;
}
