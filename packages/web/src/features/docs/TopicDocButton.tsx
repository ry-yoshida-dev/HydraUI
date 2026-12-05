import type { ReactElement } from "react";

import { isSameTopic } from "@/domain/docs/isSameTopic.js";
import { DocButton } from "./DocButton.js";
import type { TopicDocButtonProps } from "./TopicDocButtonProps.js";

/**
 * {@link DocButton} of a topic of the file shown, marked while that topic is open and opening it where the editor
 * places explanations. Render it only where `docs.hasDoc(topic)`.
 *
 * @returns The button.
 */
export function TopicDocButton({ docs, topic, name, labels }: TopicDocButtonProps): ReactElement {
  return <DocButton topic={topic} name={name} isOpen={isSameTopic(docs.topic, topic)} onClick={() => docs.show(topic)} labels={labels} />;
}
