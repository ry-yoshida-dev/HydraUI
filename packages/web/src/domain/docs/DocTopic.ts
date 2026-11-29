/**
 * What an explanation shown is about: the file, or one key of it by its path from the top of the file joined with `.`,
 * or the key of a reference of its defaults list.
 */
export type DocTopic = { readonly kind: "file" } | { readonly kind: "key"; readonly key: string };

/** The explanation of the file itself. */
export const FILE_TOPIC: DocTopic = { kind: "file" };
