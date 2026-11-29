import type { DocTopic } from "./DocTopic.js";

/**
 * Whether two topics are the same explanation.
 *
 * @param topic - A topic, or undefined for none.
 * @param other - Another.
 * @returns True if both are the file, or the same key.
 */
export function isSameTopic(topic: DocTopic | undefined, other: DocTopic): boolean {
  if (topic === undefined || topic.kind !== other.kind) {
    return false;
  }
  return topic.kind === "file" || (other.kind === "key" && topic.key === other.key);
}
