import type { ReactElement } from "react";

import { Select } from "@/components/Select.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { NEW_ENTRY_TYPES, type NewEntryType } from "@/domain/entries/NewEntryType.js";
import { fitsNewEntryType } from "@/domain/entries/fitsNewEntryType.js";
import { useLabels } from "@/state/useLabels.js";
import type { NewKeyFieldsProps } from "./NewKeyFieldsProps.js";

/**
 * Fields of a new key: its name, its value, and its type, which follows what the value reads as; types the value cannot
 * be kept as are listed but cannot be chosen.
 *
 * @returns The fields.
 */
export function NewKeyFields({ id, input, type, invalidField, problemId, onChange }: NewKeyFieldsProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  return (
    <>
      <label className="hui-add-label" htmlFor={`${id}-key`}>
        {labels.newKey}
      </label>
      <input
        id={`${id}-key`}
        type="text"
        className="hui-entry-input"
        placeholder={labels.newKeyPlaceholder}
        spellCheck={false}
        autoComplete="off"
        autoFocus
        value={input.key}
        aria-invalid={invalidField === "key"}
        aria-errormessage={invalidField === "key" ? problemId : undefined}
        onChange={(event) => onChange({ key: event.target.value })}
      />
      <label className="hui-add-label" htmlFor={`${id}-value`}>
        {labels.newValue}
      </label>
      <input
        id={`${id}-value`}
        type="text"
        className="hui-entry-input"
        placeholder={labels.valuePlaceholders[type]}
        spellCheck={false}
        autoComplete="off"
        value={input.valueText}
        aria-invalid={invalidField === "value"}
        aria-errormessage={invalidField === "value" ? problemId : undefined}
        onChange={(event) => onChange({ valueText: event.target.value })}
      />
      <label className="hui-add-label" htmlFor={`${id}-type`}>
        {labels.newType}
      </label>
      <Select
        id={`${id}-type`}
        value={type}
        onChange={(value: string) =>
          onChange({ chosenType: NEW_ENTRY_TYPES.find((candidate: NewEntryType) => candidate === value) ?? "string" })
        }
      >
        {NEW_ENTRY_TYPES.map((candidate: NewEntryType) => (
          <option key={candidate} value={candidate} disabled={!fitsNewEntryType(input.valueText, candidate)}>
            {labels.typeNames[candidate]}
          </option>
        ))}
      </Select>
    </>
  );
}
