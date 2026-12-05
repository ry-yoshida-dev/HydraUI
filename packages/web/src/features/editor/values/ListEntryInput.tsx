import { hasOpenQuote, parseListItem, type EntryValueParseResult, type JsonValue } from "@hydra-ui/core";
import { useState, type KeyboardEvent, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { ListEntryInputProps } from "./ListEntryInputProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Items of a list as chips: × removes one, and text typed after them is added with Enter or a comma, except a comma
 * inside quotes, or when the box is left. Quoted text is added as a string as written, such as `"001"` or `"a, b"`.
 * Backspace in the empty box removes the last item.
 *
 * @returns The chips and the box adding to them.
 */
export function ListEntryInput({ id, entryKey, items, onChange }: ListEntryInputProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const [text, setText] = useState<string>("");
  const [isInvalid, setIsInvalid] = useState<boolean>(false);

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
    <div className="hui-chips">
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
              onClick={() => onChange(items.filter((_: JsonValue, position: number) => position !== index))}
            >
              <Icon name="close" />
            </button>
          </span>
        );
      })}
      <input
        id={id}
        type="text"
        className="hui-chip-input"
        placeholder="+"
        spellCheck={false}
        autoComplete="off"
        value={text}
        aria-label={labels.addListItem(entryKey)}
        aria-invalid={isInvalid}
        data-tooltip={isInvalid ? labels.invalidListItem : undefined}
        onChange={(event) => {
          setText(event.target.value);
          setIsInvalid(false);
        }}
        onKeyDown={onKeyDown}
        onBlur={addTyped}
      />
    </div>
  );
}
