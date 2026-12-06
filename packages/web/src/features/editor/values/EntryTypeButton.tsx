import type { WritableEntryType } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { PopupMenu } from "@/components/PopupMenu.js";
import type { EntryTypeCell } from "@/domain/entries/EntryTypeCell.js";
import { noTypeReasonOf } from "@/domain/entries/noTypeReasonOf.js";
import { entryTypeCellOf } from "@/domain/entries/entryTypeCellOf.js";
import type { TypeChoice } from "@/domain/entries/TypeChoice.js";
import { typeChoiceItemOf } from "@/domain/entries/typeChoiceItemOf.js";
import { typeChoicesOf } from "@/domain/entries/typeChoicesOf.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { EntryTypeButtonProps } from "./EntryTypeButtonProps.js";
import { useLabels } from "@/state/useLabels.js";

const NO_TYPE = "—";

/**
 * Type of a key's value, in words, opening a menu changing it: every type is listed, the current one marked, the others
 * with the value the key would hold, or, for types the value cannot become, why not. Interpolations, `???` and values
 * the form cannot edit have no type: they show a dash, disabled, saying why. While text is typed for a key holding no
 * value, the type it reads as is shown.
 *
 * @returns The button.
 */
export function EntryTypeButton({ entry, guessedType, onChangeType }: EntryTypeButtonProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const cell: EntryTypeCell = entryTypeCellOf(entry);
  if (cell.kind !== "typed") {
    const shown: string = guessedType === undefined ? NO_TYPE : labels.entryTypeNames[guessedType];
    const reason: string = noTypeReasonOf(cell, labels);
    return (
      <button
        type="button"
        className="hui-type-button"
        aria-label={labels.typeOf(entry.key, shown)}
        aria-description={reason}
        // aria-disabled rather than disabled, so the button still shows its tooltip saying why.
        aria-disabled
        data-tooltip={reason}
      >
        <span className="hui-type-name">{shown}</span>
      </button>
    );
  }
  const shownType: WritableEntryType = guessedType ?? cell.type;
  const choices: readonly TypeChoice[] = typeChoicesOf(entry.value, cell.type);
  return (
    <PopupMenu
      buttonClassName="hui-type-button"
      alignment="start"
      trigger={
        <>
          <span className="hui-type-name" data-type={shownType}>
            {labels.entryTypeNames[shownType]}
          </span>
          <Icon name="chevronDown" />
        </>
      }
      label={labels.typeOf(entry.key, labels.entryTypeNames[shownType])}
      heading={labels.changeType}
      items={choices.map((choice: TypeChoice) => typeChoiceItemOf(choice, labels))}
      onSelect={(value: string) => {
        const chosen: TypeChoice | undefined = choices.find((choice: TypeChoice) => choice.type === value);
        if (chosen?.kind === "available") {
          onChangeType(chosen.type, chosen.value);
        }
      }}
    />
  );
}
