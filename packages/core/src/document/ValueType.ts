/**
 * Every value type, for parsing.
 */
export const VALUE_TYPES = ["integer", "float", "boolean", "string", "enum", "list", "any"] as const;

/**
 * Kind of value a config field holds, as the composed config types it.
 */
export type ValueType = (typeof VALUE_TYPES)[number];
