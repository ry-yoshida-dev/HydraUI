import type { ConfigSource } from "@hydra-ui/core";

import type { DependencyRole } from "@/domain/structure/DependencyRole.js";

/**
 * Props of {@link SourceNode}.
 */
export interface SourceNodeProps {
  readonly source: ConfigSource;
  readonly selectedFile: string | undefined;
  readonly onSelectFile: ((path: string) => void) | undefined;
  /** Filter text; a box whose file or config path does not contain it is dimmed. */
  readonly filter: string;
  /** How a config relates to the chosen config through dependencies, if it does and they are shown. */
  readonly roleOf: (configPath: string) => DependencyRole | undefined;
  /** Depth of the box in the map, 1 for the primary config. */
  readonly level: number;
  /** Place of the config among those its loading config loads, from 1. */
  readonly position: number;
  /** Number of configs its loading config loads. */
  readonly setSize: number;
  /** Config path of the box that Tab stops at. */
  readonly tabStop: string;
  /** Called with the config path of a box taking the focus. */
  readonly onFocusConfig: (configPath: string) => void;
}
