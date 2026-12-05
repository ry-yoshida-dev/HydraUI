/** Types of the values of a YAML file, as the server reports them. */
export const VALUE_ENTRY_TYPES = ["string", "integer", "float", "boolean", "list", "null", "other"] as const;

/**
 * What a key of a YAML file holds when it does not hold keys: a scalar type, a list of scalars, or `other` for anything
 * else, such as a defaults list, which is written as YAML when set.
 */
export type ValueEntryType = (typeof VALUE_ENTRY_TYPES)[number];

/** Types a value can be written as. */
export type WritableEntryType = Exclude<ValueEntryType, "other">;

/** Types a value can be written as, in the order they are offered. */
export const WRITABLE_ENTRY_TYPES: readonly WritableEntryType[] = VALUE_ENTRY_TYPES.filter(
  (type: ValueEntryType): type is WritableEntryType => type !== "other",
);
