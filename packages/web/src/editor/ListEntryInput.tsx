import { parseListItem, type JsonValue } from "@hydra-ui/core";
import { useState, type KeyboardEvent, type ReactElement } from "react";

import { Icon } from "../icons/Icon.js";
import type { ListEntryInputProps } from "./ListEntryInputProps.js";

/**
 * Items of a list as chips: × removes one, and text typed after them is added with Enter or a comma. Backspace in the
 * empty box removes the last item.
 *
 * @returns The chips and the box adding to them.
 */
export function ListEntryInput({ id, entryKey, items, onChange, labels }: ListEntryInputProps): ReactElement {
  const [text, setText] = useState<string>("");

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if ((event.key === "Enter" || event.key === ",") && text.trim() !== "") {
      event.preventDefault();
      onChange([...items, parseListItem(text)]);
      setText("");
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
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
