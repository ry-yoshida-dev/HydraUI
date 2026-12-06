import type { CSSProperties, KeyboardEventHandler, ReactNode, RefObject } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link PartRoot}.
 */
export interface PartRootProps {
  /** The root element, such as for popups placed beside the part. */
  readonly root: RefObject<HTMLElement | null>;
  /** Class naming the part, such as `hui-file-editor`. */
  readonly partClassName: string;
  /** Class the application adds. */
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  /** Text of the part, provided to the controls inside it. */
  readonly labels: ExplorerLabels;
  /** Drawing the content again is tried after a render failure whenever this changes, such as with every new document. */
  readonly resetKey: unknown;
  readonly role?: string | undefined;
  /** Accessible name of the part. */
  readonly label?: string | undefined;
  readonly onKeyDown?: KeyboardEventHandler<HTMLElement> | undefined;
  readonly children: ReactNode;
}
