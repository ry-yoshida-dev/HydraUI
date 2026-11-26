/** Types of the values of a YAML file, as the server reports them. */
export const VALUE_ENTRY_TYPES = ["integer", "float", "boolean", "string", "null", "list", "other"] as const;

/**
 * What a key of a YAML file holds when it does not hold keys: a scalar type, a list of scalars, or `other` for anything
 * else, such as a defaults list, which is shown but not edited.
 */
export type ValueEntryType = (typeof VALUE_ENTRY_TYPES)[number];

/** Types a value can be written as. */
export type WritableEntryType = Exclude<ValueEntryType, "other">;
