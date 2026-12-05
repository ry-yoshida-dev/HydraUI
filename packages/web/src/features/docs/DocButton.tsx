import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { topicIdOf } from "@/domain/docs/topicIdOf.js";
import type { DocButtonProps } from "./DocButtonProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Small button opening the explanation of a key or a file, marked while it is shown. It carries its topic in
 * `data-doc-topic`, so the focus can come back to it when the explanation closes.
 *
 * @returns The button.
 */
export function DocButton({ topic, name, isOpen, onClick }: DocButtonProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  return (
    <button
      type="button"
      className="hui-doc-button"
      aria-label={labels.openDoc(name)}
      aria-expanded={isOpen}
      data-tooltip={labels.openDoc(name)}
      data-doc-topic={topicIdOf(topic)}
      onClick={onClick}
    >
      <Icon name="doc" />
    </button>
  );
}
