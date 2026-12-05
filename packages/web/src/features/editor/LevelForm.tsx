import {
  optionFilePathOf,
  referenceFolderPathOf,
  referenceFoldersOf,
  withoutDefaults,
  type ConfigReference,
  type FileDraft,
  type FileEntry,
  type JsonValue,
  type ReferenceDestination,
  type ReferenceFolder,
  type WritableEntryType,
} from "@hydra-ui/core";
import { useEffect, useRef, type ReactElement, type RefObject } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { referenceDocKeyOf } from "@/domain/docs/referenceDocKeyOf.js";
import { FILE_TOPIC, type DocTopic } from "@/domain/docs/DocTopic.js";
import { passesFilter } from "@/domain/filter/findMatch.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { InlineDoc } from "@/features/docs/InlineDoc.js";
import { TopicDocButton } from "@/features/docs/TopicDocButton.js";
import { AddEntryForm } from "@/features/editor/adding/AddEntryForm.js";
import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";
import { ExplainedEntry } from "@/features/editor/rows/ExplainedEntry.js";
import type { LevelFormProps } from "./LevelFormProps.js";
import { MappingEntryRow } from "@/features/editor/rows/MappingEntryRow.js";
import { ReferenceEntryRow } from "@/features/editor/rows/ReferenceEntryRow.js";
import type { ReferenceOpening } from "@/domain/references/ReferenceOpening.js";
import { ReferenceResult } from "@/features/editor/adding/ReferenceResult.js";
import { ValueEntryRow } from "@/features/editor/rows/ValueEntryRow.js";

/**
 * One level of keys of a file as a form: at the top of the file, the references of its defaults list first, then the
 * keys holding values, each with its type and a mark telling what became of it once the config was composed, then the
 * keys holding keys, which open as the next level. Only keys matching the filter are listed. The last row adds a key,
 * in a form opened in its place; where keys cannot be added, it stays, disabled, saying why. When the control holding
 * the focus goes away, as on opening another level or file or on closing the form, the focus moves to the first row
 * or back to the add button rather than leaving the panel.
 *
 * @returns The rows.
 */
export function LevelForm({
  session,
  draft,
  level,
  filePath,
  fileName,
  filter,
  checked,
  onCheck,
  keysFixedReason,
  onChange,
  onAdd,
  onNavigate,
  isAdding,
  onAddingChange,
  docs,
  docPlacement,
  optionsByFolder,
  filePaths,
  filePackage,
  topKeys,
  finalValues,
  onOpenFile,
  labels,
}: LevelFormProps): ReactElement {
  const isTop: boolean = level.length === 0;
  const keys: readonly FileEntry[] = draft.entriesAt(level) ?? [];
  const all: readonly FileEntry[] = isTop ? withoutDefaults(keys) : keys;
  const allReferences: readonly ConfigReference[] = isTop ? draft.references : [];
  const entries: readonly FileEntry[] = all.filter((entry: FileEntry) => passesFilter(entry.key, filter));
  const references: readonly ConfigReference[] = allReferences.filter((reference: ConfigReference) => passesFilter(reference.name, filter));
  const values: readonly FileEntry[] = entries.filter((entry: FileEntry) => entry.kind === "value");
  const mappings: readonly FileEntry[] = entries.filter((entry: FileEntry) => entry.kind === "mapping");
  const shownCount: number = entries.length + references.length;
  const totalCount: number = all.length + allReferences.length;
  const isFiltered: boolean = filter.trim() !== "";
  const pathOf = (key: string): readonly string[] => [...level, key];
  const referenceFolders: readonly ReferenceFolder[] | undefined = isTop ? referenceFoldersOf(optionsByFolder, filePath) : undefined;
  const isChecked = (entry: CheckedEntry): boolean =>
    checked.some((candidate: CheckedEntry) => candidate.kind === entry.kind && candidate.key === entry.key);
  const checkProps = (entry: CheckedEntry) =>
    ({
      isChecked: isChecked(entry),
      onCheck: (isNowChecked: boolean) => onCheck(entry, isNowChecked),
      checkDisabledReason: keysFixedReason,
    }) as const;
  const entriesElement: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
  const addButton: RefObject<HTMLButtonElement | null> = useRef<HTMLButtonElement>(null);
  useFocusKept(`${filePath}\n${level.join("\n")}`, isAdding, entriesElement, addButton);
  const docButtonOf = (topic: DocTopic, name: string): ReactElement | undefined =>
    docs.hasDoc(topic) ? <TopicDocButton docs={docs} topic={topic} name={name} labels={labels} /> : undefined;

  return (
    <>
      {isFiltered ? <p className="hui-editor-note">{labels.shownCount(shownCount, totalCount)}</p> : null}
      <InlineDoc docs={docs} placement={docPlacement} topic={FILE_TOPIC} labels={labels} />
      {values.length + references.length === 0 ? null : (
        // Each control is named by its own key, so the headings are for the eye only.
        <div className="hui-entry-columns" aria-hidden="true">
          <span>{labels.columns.key}</span>
          <span>{labels.columns.type}</span>
          <span>{labels.columns.value}</span>
        </div>
      )}
      <div ref={entriesElement} className="hui-entries" onFocus={docs.followFocus}>
        {references.map((reference: ConfigReference) => {
          const folderPath: string = referenceFolderPathOf(filePath, reference);
          const docKey: string = referenceDocKeyOf(docs.doc, reference);
          return (
            <ExplainedEntry key={`reference:${reference.key}`} docKey={docKey} docs={docs} docPlacement={docPlacement} labels={labels}>
              <ReferenceEntryRow
                reference={reference}
                options={optionsByFolder.get(folderPath) ?? []}
                {...checkProps({ kind: "reference", key: reference.key })}
                onChoose={(option: string) => onChange((latest: FileDraft) => latest.withReferenceOption(reference.key, option))}
                onOpen={openingOf(reference, folderPath, filePaths, onOpenFile, labels)}
                query={filter}
                docButton={docButtonOf({ kind: "key", key: docKey }, reference.name)}
                labels={labels}
              />
            </ExplainedEntry>
          );
        })}
        {values.map((entry: FileEntry) =>
          entry.kind === "value" ? (
            <ExplainedEntry
              key={`key:${entry.key}`}
              docKey={pathOf(entry.key).join(".")}
              docs={docs}
              docPlacement={docPlacement}
              labels={labels}
            >
              <ValueEntryRow
                entry={entry}
                {...checkProps({ kind: "key", key: entry.key })}
                onChange={(type: WritableEntryType, value: JsonValue) =>
                  onChange((latest: FileDraft) => latest.withValue(pathOf(entry.key), type, value))
                }
                finalValue={finalValues?.of(pathOf(entry.key))}
                onOpenFile={onOpenFile}
                query={filter}
                docButton={docButtonOf({ kind: "key", key: pathOf(entry.key).join(".") }, entry.key)}
                labels={labels}
              />
            </ExplainedEntry>
          ) : null,
        )}
      </div>
      {mappings.length === 0 ? null : (
        <div className="hui-entries hui-mappings" onFocus={docs.followFocus}>
          {mappings.map((entry: FileEntry) =>
            entry.kind === "mapping" ? (
              <ExplainedEntry
                key={`key:${entry.key}`}
                docKey={pathOf(entry.key).join(".")}
                docs={docs}
                docPlacement={docPlacement}
                labels={labels}
              >
                <MappingEntryRow
                  entry={entry}
                  {...checkProps({ kind: "key", key: entry.key })}
                  onOpen={() => onNavigate(pathOf(entry.key))}
                  query={filter}
                  docButton={docButtonOf({ kind: "key", key: pathOf(entry.key).join(".") }, entry.key)}
                  labels={labels}
                />
              </ExplainedEntry>
            ) : null,
          )}
        </div>
      )}
      {shownCount === 0 ? (
        <p className="hui-part-message">{isFiltered && totalCount > 0 ? labels.noMatchingKeys(filter.trim()) : labels.emptyMapping}</p>
      ) : null}
      {isAdding && keysFixedReason === undefined ? (
        <AddEntryForm
          siblings={keys}
          onClose={() => onAddingChange(false)}
          onAdd={(entry: FileEntry) => onAdd((latest: FileDraft) => latest.withAdded(level, entry))}
          referenceFolders={referenceFolders}
          referenceNames={draft.takenNames}
          fileName={fileName}
          onAddReference={(folder: string, option: string, destination: ReferenceDestination) =>
            onAdd((latest: FileDraft) => latest.withReference(folder, option, destination))
          }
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
              labels={labels}
            />
          )}
          labels={labels}
        />
      ) : (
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
      )}
    </>
  );
}

/** Give the focus a place in the form when the shown level changes or the add form closes while it held the focus. */
function useFocusKept(
  levelKey: string,
  isAdding: boolean,
  entriesElement: RefObject<HTMLDivElement | null>,
  addButton: RefObject<HTMLButtonElement | null>,
): void {
  const shownLevel: RefObject<string> = useRef<string>(levelKey);
  const wasAdding: RefObject<boolean> = useRef<boolean>(isAdding);
  useEffect(() => {
    const hasMoved: boolean = shownLevel.current !== levelKey;
    const hasClosedForm: boolean = wasAdding.current && !isAdding;
    shownLevel.current = levelKey;
    wasAdding.current = isAdding;
    const isFocusLost: boolean = document.activeElement === null || document.activeElement === document.body;
    if (!isFocusLost) {
      return;
    }
    if (hasMoved) {
      // The rows of values and of keys holding keys are in two lists side by side.
      const firstControl: HTMLElement | null | undefined = entriesElement.current?.parentElement?.querySelector<HTMLElement>(
        ".hui-entries :is(button:not([tabindex='-1']), input, select, textarea)",
      );
      (firstControl ?? addButton.current)?.focus();
    } else if (hasClosedForm) {
      addButton.current?.focus();
    }
  }, [levelKey, isAdding, entriesElement, addButton]);
}

function openingOf(
  reference: ConfigReference,
  folderPath: string,
  filePaths: ReadonlySet<string>,
  onOpenFile: ((path: string) => void) | undefined,
  labels: ExplorerLabels,
): ReferenceOpening {
  if (!reference.isChoosable) {
    return { kind: "unavailable", reason: labels.severalOptions(reference.options) };
  }
  const path: string = optionFilePathOf(folderPath, reference.option);
  if (onOpenFile === undefined) {
    return { kind: "unavailable", reason: labels.cannotOpenHere };
  }
  if (!filePaths.has(path)) {
    return { kind: "unavailable", reason: labels.referenceFileMissing(path) };
  }
  return { kind: "available", open: () => onOpenFile(path) };
}
