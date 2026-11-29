import { useId, type ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { IconButton } from "@/components/IconButton.js";
import { Icon } from "@/components/icons/Icon.js";
import type { ReferenceEntryRowProps } from "./ReferenceEntryRowProps.js";

/**
 * One key taken from another file through the defaults list: a check box to select it for deletion where references
 * can be removed, the key, the file it refers to, which can be switched to another file of the same folder, and a
 * button opening that file.
 *
 * @returns The row.
 */
export function ReferenceEntryRow({
  reference,
  options,
  isChecked,
  onCheck,
  onChoose,
  onOpen,
  query,
  docButton,
  labels,
}: ReferenceEntryRowProps): ReactElement {
  const id: string = useId();
  // A file missing from the folder is still offered, so the select shows what the defaults list says.
  const choices: readonly string[] = options.includes(reference.option) ? options : [reference.option, ...options];
  return (
    <div className="hui-entry hui-reference-entry">
      {onCheck === undefined ? (
        <span />
      ) : (
        <input
          type="checkbox"
          className="hui-entry-check"
          checked={isChecked}
          aria-label={labels.selectEntry(reference.name)}
          onChange={(event) => onCheck(event.target.checked)}
        />
      )}
      <div className="hui-entry-key">
        <label htmlFor={id} className="hui-entry-name" title={reference.name}>
          <Highlighted text={reference.name} query={query} />
        </label>
        {docButton}
      </div>
      <div className="hui-entry-value">
        <span className="hui-select-wrap hui-reference-select">
          <Icon name="link" />
          <select
            id={id}
            className="hui-entry-select"
            value={reference.option}
            aria-label={labels.referenceOption(reference.name)}
            onChange={(event) => onChoose(event.target.value)}
          >
            {choices.map((option: string) => (
              <option key={option} value={option}>
                {`${option}.yaml`}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" />
        </span>
      </div>
      <IconButton
        icon="chevronRight"
        label={labels.openReference(`${reference.option}.yaml`)}
        onClick={() => onOpen?.()}
        isDisabled={onOpen === undefined}
        isSmall
      />
    </div>
  );
}
