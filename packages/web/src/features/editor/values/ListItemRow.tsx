import { formatListItem, jsonEquals, parseListItem, type EntryValueParseResult, type JsonValue } from "@hydra-ui/core";
import { useId, useState, type KeyboardEvent, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";
import type { ListItemRowProps } from "./ListItemRowProps.js";

/**
 * Row of one item of a list: the handle it is dragged by, its box and the button removing it. The box is read as an item
 * once it is left or Enter is pressed: quoted text is a string as written, such as `"001"`, and text that is not one
 * item stays, marked, so that it can be corrected; Escape puts back the item, or drops the row of a new one. Alt+↑ and Alt+↓ move the item. An item
 * holding a list or mapping is shown but not edited in its box.
 *
 * @returns The row.
 */
export function ListItemRow(props: ListItemRowProps): ReactElement {
  const { id, entryKey, index, item, isDropTarget, onCommit, onRemove, onCancel, onMove } = props;
  const labels: ExplorerLabels = useLabels();
  const saved: string = item === undefined ? "" : formatListItem(item);
  const isNested: boolean = item !== null && typeof item === "object";
  const [text, setText] = useState<string>(saved);
  const [isInvalid, setIsInvalid] = useState<boolean>(false);
  const reasonId: string = useId();

  // The item the box reads as, or undefined when it is unchanged; marks the box where it reads as no item.
  const edited = (): { readonly value: JsonValue } | "unchanged" | "empty" | "invalid" => {
    if (text.trim() === "") {
      return "empty";
    }
    if (text === saved) {
      return "unchanged";
    }
    const read: EntryValueParseResult = parseListItem(text);
    if (!read.isValid) {
      return "invalid";
    }
    return item !== undefined && jsonEquals(read.value, item) ? "unchanged" : { value: read.value };
  };

  const commit = (isEnter: boolean): void => {
    if (isNested) {
      return;
    }
    const result = edited();
    if (result === "empty") {
      onRemove();
    } else if (result === "invalid") {
      setIsInvalid(true);
    } else if (result !== "unchanged") {
      onCommit(result.value, isEnter);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      if (item === undefined) {
        return;
      }
      event.preventDefault();
      const result = edited();
      onMove(index + (event.key === "ArrowUp" ? -1 : 1), typeof result === "object" ? result.value : undefined);
    } else if (event.key === "Enter") {
      event.preventDefault();
      commit(true);
    } else if (event.key === "Escape" && item === undefined) {
      event.preventDefault();
      onCancel?.();
    } else if (event.key === "Escape" && text !== saved) {
      event.preventDefault();
      setText(saved);
      setIsInvalid(false);
    }
  };

  const name: string = saved === "" ? labels.listItem(entryKey, index + 1) : saved;
  return (
    <div className="hui-list-row" data-index={index} data-drop-target={isDropTarget} onDragOver={props.onDragOver} onDrop={props.onDrop}>
      <span
        className="hui-list-grip"
        draggable={item !== undefined}
        data-tooltip={item === undefined ? undefined : labels.moveListItem}
        aria-hidden="true"
        onDragStart={props.onDragStart}
        onDragEnd={props.onDragEnd}
      >
        {item === undefined ? null : <Icon name="grip" />}
      </span>
      <input
        id={id}
        type="text"
        className="hui-entry-input"
        spellCheck={false}
        autoComplete="off"
        value={isNested ? JSON.stringify(item) : text}
        readOnly={isNested}
        aria-label={labels.listItem(entryKey, index + 1)}
        aria-invalid={isInvalid}
        aria-errormessage={isInvalid ? reasonId : undefined}
        aria-describedby={isInvalid ? reasonId : undefined}
        // Undo and redo are the panel's until the box holds typed text of its own.
        data-keeps-undo={text !== saved}
        data-tooltip={isNested ? labels.nestedListItem : isInvalid ? labels.invalidListItem : undefined}
        onChange={(event) => {
          setText(event.target.value);
          setIsInvalid(false);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => commit(false)}
      />
      {isInvalid ? (
        <span id={reasonId} className="hui-visually-hidden">
          {labels.invalidListItem}
        </span>
      ) : null}
      <button
        type="button"
        className="hui-list-remove"
        aria-label={labels.removeListItem(name)}
        data-tooltip={labels.removeListItem(name)}
        // Pressing it leaves the box first; keep the box from reading its text as an item on the way out.
        onPointerDown={(event) => event.preventDefault()}
        onClick={onRemove}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
