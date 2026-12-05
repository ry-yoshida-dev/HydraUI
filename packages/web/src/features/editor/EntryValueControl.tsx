import { isMissingValue, type JsonValue } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { Toggle } from "@/components/Toggle.js";
import { describeValue } from "@/domain/entries/describeValue.js";
import { EntryTextInput } from "./EntryTextInput.js";
import type { EntryValueControlProps } from "./EntryValueControlProps.js";
import { ListEntryInput } from "./ListEntryInput.js";

/**
 * Control for the value of a key, chosen by its type: a text box for numbers, strings and keys holding no value (null
 * or `???`), a switch for booleans, chips for lists, and plain text for values the form cannot edit, which have no
 * control for `id` to name.
 *
 * @returns The control.
 */
export function EntryValueControl({ id, entry, isRequired, onChange, onTypeGuess, labels }: EntryValueControlProps): ReactElement {
  switch (entry.type) {
    case "integer":
    case "float":
    case "string":
    case "null":
      return (
        <EntryTextInput
          id={id}
          type={entry.type}
          value={entry.value}
          hasNoValue={entry.type === "null" || isMissingValue(entry.value)}
          isRequired={isRequired}
          label={entry.key}
          onChange={onChange}
          onTypeGuess={onTypeGuess}
          labels={labels}
        />
      );
    case "boolean":
      return (
        <Toggle
          id={id}
          isOn={entry.value === true}
          onChange={(isOn: boolean) => onChange("boolean", isOn)}
          text={String(entry.value === true)}
          label={entry.key}
        />
      );
    case "list":
      return (
        <ListEntryInput
          id={id}
          entryKey={entry.key}
          items={Array.isArray(entry.value) ? entry.value : []}
          onChange={(items: readonly JsonValue[]) => onChange("list", [...items])}
          labels={labels}
        />
      );
    case "other":
      return (
        <span className="hui-entry-fixed" data-tooltip={`${describeValue(entry.value)}\n${labels.notEditable}`}>
          {describeValue(entry.value)}
        </span>
      );
    default: {
      const unreachable: never = entry.type;
      throw new TypeError(`Unknown entry type: ${String(unreachable)}`);
    }
  }
}
