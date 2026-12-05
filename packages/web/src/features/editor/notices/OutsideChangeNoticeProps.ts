import type { OutsideChange } from "@/domain/files/OutsideChange.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link OutsideChangeNotice}.
 */
export interface OutsideChangeNoticeProps {
  readonly change: OutsideChange;
  /** Text of the file as shown until now. */
  readonly shownText: string;
  /** Whether there are unsaved edits, which loading the latest content discards. */
  readonly hasDraft: boolean;
  /** Shows the latest content, dropping the unsaved edits. */
  readonly onLoad: () => void;
  readonly labels: ExplorerLabels;
}
