import type { JsonValue } from "@hydra-ui/core";
import type { DragEvent } from "react";

/**
 * Props of {@link ListItemRow}.
 */
export interface ListItemRowProps {
  /** Id of the item's box, for a label outside the list to name. */
  readonly id?: string | undefined;
  /** Key of the list, naming the box. */
  readonly entryKey: string;
  /** Place of the item in the list, from 0. */
  readonly index: number;
  /** The item; undefined for the row of an item still being typed, not yet in the list. */
  readonly item: JsonValue | undefined;
  /** Whether a dragged item would be dropped before this one. */
  readonly isDropTarget: boolean;
  /** Called with the item read from the box once it is left or Enter is pressed, if it changed. */
  readonly onCommit: (value: JsonValue, isEnter: boolean) => void;
  /** Called when the item is removed, or its box is left empty. */
  readonly onRemove: () => void;
  /** Called when Escape drops the row of an item still being typed. */
  readonly onCancel?: (() => void) | undefined;
  /**
   * Called to move the item to another place, with the item as edited in its box if that changed and reads as one.
   */
  readonly onMove: (to: number, edited: JsonValue | undefined) => void;
  readonly onDragStart: (event: DragEvent<HTMLElement>) => void;
  readonly onDragOver: (event: DragEvent<HTMLElement>) => void;
  readonly onDrop: (event: DragEvent<HTMLElement>) => void;
  readonly onDragEnd: () => void;
}
