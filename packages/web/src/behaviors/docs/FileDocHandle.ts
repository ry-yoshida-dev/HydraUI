import type { DocSection, FileDoc } from "@hydra-ui/core";
import type { FocusEvent } from "react";

import type { DocTopic } from "@/domain/docs/DocTopic.js";

/**
 * Explanations of the file an editor shows, see {@link useFileDoc}.
 */
export interface FileDocHandle {
  /** The file's explanation split into the file's own and each key's; undefined when the server has none. */
  readonly doc: FileDoc | undefined;
  /** Parts of the explanation whose headings name no key of the file, pointed out with the file's explanation. */
  readonly unmatched: readonly DocSection[];
  /** The explanation shown; undefined while none is. */
  readonly topic: DocTopic | undefined;
  /**
   * Whether the topic has an explanation, so that a button opening it is offered; the file has one when it has an
   * overview, or parts naming no key or naming a key already explained.
   */
  readonly hasDoc: (topic: DocTopic) => boolean;
  /** Show a topic's explanation; showing the one already open closes it, except in the split pane. */
  readonly show: (topic: DocTopic) => void;
  /** Close the explanation, giving the focus back to the button that opened it. */
  readonly close: () => void;
  /** Follow the key a row inside `data-doc-key` was focused in, for the split pane. */
  readonly followFocus: (event: FocusEvent<HTMLElement>) => void;
  /** Whether the split pane is folded down to its head. */
  readonly isSplitCollapsed: boolean;
  readonly setSplitCollapsed: (isCollapsed: boolean) => void;
}
