import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { DocButtonProps } from "./DocButtonProps.js";

/**
 * Small button opening the explanation of a key or a file, marked while it is shown.
 *
 * @returns The button.
 */
export function DocButton({ name, isOpen, onClick, labels }: DocButtonProps): ReactElement {
  return (
    <button
      type="button"
      className="hui-doc-button"
      aria-label={labels.openDoc(name)}
      aria-expanded={isOpen}
      data-tooltip={labels.openDoc(name)}
      onClick={onClick}
    >
      <Icon name="doc" />
    </button>
  );
}
