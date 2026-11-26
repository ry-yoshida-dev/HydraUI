import type { ConfigField } from "./ConfigField.js";
import type { ConfigSection } from "./ConfigSection.js";

/**
 * Node of the composed config tree.
 */
export type ConfigNode = ConfigField | ConfigSection;
