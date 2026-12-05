import { referenceFoldersOf, type ConfigReference, type ReferenceDestination } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";
import { AddEntryForm } from "./AddEntryForm.js";
import type { AddEntrySlotProps } from "./AddEntrySlotProps.js";
import { ReferenceResult } from "./ReferenceResult.js";

/**
 * Last row of a level: the button adding a key, or the form adding it in its place. Where keys cannot be added, the
 * button stays, disabled, saying why. References can be added at the top of a file only.
 *
 * @returns The button or the form.
 */
export function AddEntrySlot({
  session,
  draft,
  level,
  filePath,
  fileName,
  filePackage,
  topKeys,
  optionsByFolder,
  keysFixedReason,
  isAdding,
  onAddingChange,
  onAdd,
  addButton,
}: AddEntrySlotProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  if (isAdding && keysFixedReason === undefined) {
    return (
      <AddEntryForm
        level={level}
        siblings={draft.entriesAt(level) ?? []}
        referenceFolders={level.length === 0 ? referenceFoldersOf(optionsByFolder, filePath) : undefined}
        referenceNames={draft.takenNames}
        fileName={fileName}
        onAdd={onAdd}
        onClose={() => onAddingChange(false)}
        referenceResult={(referencedPath: string, destination: ReferenceDestination) => (
          <ReferenceResult
            session={session}
            path={referencedPath}
            destination={destination}
            fileEntries={draft.entries}
            referencedKeys={draft.references
              // References with no key put their config into a level rather than at a key of it.
              .filter((reference: ConfigReference) => reference.target.path.length > 0)
              .map((reference: ConfigReference) => reference.name)}
            filePackage={filePackage}
            topKeys={topKeys}
          />
        )}
      />
    );
  }
  return (
    <button
      ref={addButton}
      type="button"
      className="hui-add-line"
      // aria-disabled rather than disabled, so the button still shows its tooltip saying why.
      aria-disabled={keysFixedReason === undefined ? undefined : true}
      data-tooltip={keysFixedReason}
      onClick={keysFixedReason === undefined ? () => onAddingChange(true) : undefined}
    >
      <Icon name="plus" />
      {labels.addEntry}
    </button>
  );
}
