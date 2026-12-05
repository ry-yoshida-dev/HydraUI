import { optionFileNameOf } from "@hydra-ui/core";
import { useId, type ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { IconButton } from "@/components/IconButton.js";
import { Select } from "@/components/Select.js";
import type { ReferenceEntryRowProps } from "./ReferenceEntryRowProps.js";
import { EntryCheck } from "./EntryCheck.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * One key taken from another file through the defaults list: a check box to select it for deletion, the key, the file
 * it refers to, which can be switched to another file of the same folder, and a button opening that file. A reference
 * selecting several files shows them, its switch and button disabled, saying why; so does the button of a file that
 * cannot be opened.
 *
 * @returns The row.
 */
export function ReferenceEntryRow({
  reference,
  options,
  isChecked,
  onCheck,
  checkDisabledReason,
  onChoose,
  onOpen,
  query,
  docButton,
}: ReferenceEntryRowProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const id: string = useId();
  const files: string = reference.isChoosable
    ? optionFileNameOf(reference.option)
    : reference.options.map((option: string) => optionFileNameOf(option)).join(", ");
  // A file missing from the folder is still offered, so the select shows what the defaults list says.
  const choices: readonly string[] =
    !reference.isChoosable || options.includes(reference.option) ? options : [reference.option, ...options];
  const fixedReason: string | undefined = reference.isChoosable
    ? undefined
    : labels.severalOptions(reference.options.map((option: string) => optionFileNameOf(option)));
  const openReason: string | undefined = fixedReason ?? (onOpen.kind === "unavailable" ? onOpen.reason : undefined);
  return (
    <div className="hui-entry hui-reference-entry">
      <EntryCheck label={labels.selectEntry(reference.name)} isChecked={isChecked} onCheck={onCheck} disabledReason={checkDisabledReason} />
      <div className="hui-entry-key">
        <label htmlFor={id} className="hui-entry-name" data-tooltip={reference.name}>
          <Highlighted text={reference.name} query={query} />
        </label>
        {docButton}
      </div>
      <div className="hui-entry-value">
        <Select
          id={id}
          className="hui-reference-select"
          icon="link"
          value={reference.isChoosable ? reference.option : files}
          onChange={reference.isChoosable ? onChoose : undefined}
          label={labels.referenceOption(reference.name)}
          disabledReason={fixedReason}
        >
          {reference.isChoosable ? (
            choices.map((option: string) => (
              <option key={option} value={option}>
                {optionFileNameOf(option)}
              </option>
            ))
          ) : (
            <option value={files}>{files}</option>
          )}
        </Select>
      </div>
      <IconButton
        icon="chevronRight"
        label={labels.openReference(files)}
        tooltip={openReason === undefined ? undefined : `${labels.openReference(files)}\n${openReason}`}
        onClick={() => {
          if (onOpen.kind === "available") {
            onOpen.open();
          }
        }}
        isDisabled={openReason !== undefined}
        isSmall
      />
    </div>
  );
}
