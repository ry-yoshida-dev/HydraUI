import { hasOpenQuote, parseListItem, type EntryValueParseResult, type JsonValue } from "@hydra-ui/core";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { ListEntryInputProps } from "./ListEntryInputProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Items of a list as chips: × removes one, and text typed after them is added with Enter or a comma, except a comma
 * inside quotes, or when the box is left. Quoted text is added as a string as written, such as `"001"` or `"a, b"`.
 * Backspace in the empty box removes the last item. Removing an item with its × gives the focus to the item that takes
 * its place, else the one before, else the box.
 *
 * @returns The chips and the box adding to them.
 */
export function ListEntryInput({ id, entryKey, items, onChange }: ListEntryInputProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const [text, setText] = useState<string>("");
  const [isInvalid, setIsInvalid] = useState<boolean>(false);
  const reasonId: string = useId();
  const chips = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // Place of the item removed with its ×, whose neighbor takes the focus once the items shown change.
  const removedAt = useRef<number | undefined>(undefined);
  useEffect(() => {
    const at: number | undefined = removedAt.current;
    if (at === undefined) {
      return;
    }
    removedAt.current = undefined;
    const buttons: NodeListOf<HTMLButtonElement> | undefined = chips.current?.querySelectorAll<HTMLButtonElement>(".hui-chip-remove");
    (buttons?.[Math.min(at, buttons.length - 1)] ?? input.current)?.focus();
  }, [items]);

  // Text that is not one item stays, marked, so that it can be corrected.
  const addTyped = (): void => {
    if (text.trim() === "") {
      return;
    }
    const item: EntryValueParseResult = parseListItem(text);
    setIsInvalid(!item.isValid);
    if (item.isValid) {
      onChange([...items, item.value]);
      setText("");
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    const isAdding: boolean = event.key === "Enter" || (event.key === "," && !hasOpenQuote(text));
    if (isAdding && text.trim() !== "") {
      event.preventDefault();
      addTyped();
    } else if (event.key === "Backspace" && text === "" && items.length > 0) {
      onChange(items.slice(0, -1));
    }
  };

  return (
    <div ref={chips} className="hui-chips">
      {items.map((item: JsonValue, index: number) => {
        const name: string = typeof item === "string" ? item : JSON.stringify(item);
        return (
          <span key={`${index}:${name}`} className="hui-chip">
            <span className="hui-chip-text">{name}</span>
            <button
              type="button"
              className="hui-chip-remove"
              aria-label={labels.removeListItem(name)}
              data-tooltip={labels.removeListItem(name)}
              onClick={() => {
                removedAt.current = index;
                onChange(items.filter((_: JsonValue, position: number) => position !== index));
              }}
            >
              <Icon name="close" />
            </button>
          </span>
        );
      })}
      <input
        ref={input}
        id={id}
        type="text"
        className="hui-chip-input"
        placeholder="+"
        spellCheck={false}
        autoComplete="off"
        value={text}
        aria-label={labels.addListItem(entryKey)}
        aria-invalid={isInvalid}
        aria-errormessage={isInvalid ? reasonId : undefined}
        aria-describedby={isInvalid ? reasonId : undefined}
        // Undo and redo are the panel's while the box is empty, and the box's own once text is typed.
        data-keeps-undo={text !== ""}
        data-tooltip={isInvalid ? labels.invalidListItem : undefined}
        onChange={(event) => {
          setText(event.target.value);
          setIsInvalid(false);
        }}
        onKeyDown={onKeyDown}
        onBlur={addTyped}
      />
      {isInvalid ? (
        <span id={reasonId} className="hui-visually-hidden">
          {labels.invalidListItem}
        </span>
      ) : null}
    </div>
  );
}
