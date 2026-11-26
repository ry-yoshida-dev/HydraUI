/**
 * Kind of value a config field holds, which decides the control editing it.
 */
export type ValueType = "integer" | "float" | "boolean" | "string" | "enum" | "list" | "any";

/**
 * Every value type, for parsing.
 */
export const VALUE_TYPES: readonly ValueType[] = ["integer", "float", "boolean", "string", "enum", "list", "any"];
