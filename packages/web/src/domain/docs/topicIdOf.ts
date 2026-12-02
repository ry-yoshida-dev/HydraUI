import type { DocTopic } from "./DocTopic.js";

/**
 * Text naming a topic, the same for the same explanation, such as to find the button that opens it.
 *
 * @param topic - The topic.
 * @returns `file` for the file, or `key:` and the key.
 */
export function topicIdOf(topic: DocTopic): string {
  return topic.kind === "file" ? "file" : `key:${topic.key}`;
}
