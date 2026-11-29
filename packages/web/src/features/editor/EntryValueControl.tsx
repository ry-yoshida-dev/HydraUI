import type { JsonValue } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { Toggle } from "../controls/Toggle.js";
import { EntryTextInput } from "./EntryTextInput.js";
import type { EntryValueControlProps } from "./EntryValueControlProps.js";
import { ListEntryInput } from "./ListEntryInput.js";

/**
 * Control for the value of a key, chosen by its type: a text box for numbers and strings, a switch for booleans, chips
 * for lists, and plain text for null and for values the form cannot edit.
 *
 * @returns The control.
 */
export function EntryValueControl({ id, entry, onChange, labels }: EntryValueControlProps): ReactElement {
  switch (entry.type) {
    case "integer":
    case "float":
    case "string": {
      const type: "integer" | "float" | "string" = entry.type;
      return (
        <EntryTextInput
          id={id}
          type={type}
          value={entry.value}
          label={entry.key}
          onChange={(value: JsonValue) => onChange(type, value)}
          labels={labels}
        />
      );
    }
    case "boolean":
      return (
        <Toggle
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
    case "null":
      return (
        <span id={id} className="hui-entry-fixed">
          null
        </span>
      );
    case "other":
      return (
        <span id={id} className="hui-entry-fixed" data-tooltip={`${describe(entry.value)}\n${labels.notEditable}`}>
          {describe(entry.value)}
        </span>
      );
    default: {
      const unreachable: never = entry.type;
      throw new TypeError(`Unknown entry type: ${String(unreachable)}`);
    }
  }
}

/** Write a value the form cannot edit the way YAML lists and mappings read inline, as `backbone: resnet, _self_`. */
function describe(value: JsonValue): string {
  if (Array.isArray(value)) {
    return value.map(describe).join(", ");
  }
  if (value !== null && typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]: [string, JsonValue]) => `${key}: ${describe(item)}`)
      .join(", ");
  }
  return String(value);
}
