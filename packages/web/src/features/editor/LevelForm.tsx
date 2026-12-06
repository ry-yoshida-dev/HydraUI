import {
  referenceFolderPathOf,
  withoutDefaults,
  type ConfigReference,
  type FileDraft,
  type FileEntry,
  type FileMappingEntry,
  type FileValueEntry,
  type JsonValue,
  type WritableEntryType,
} from "@hydra-ui/core";
import type { ReactElement } from "react";

import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";
import { docKeyOf } from "@/domain/docs/docKeyOf.js";
import { FILE_TOPIC } from "@/domain/docs/DocTopic.js";
import { referenceDocKeyOf } from "@/domain/docs/referenceDocKeyOf.js";
import { passesFilter } from "@/domain/filter/passesFilter.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { referenceOpeningOf } from "@/domain/references/referenceOpeningOf.js";
import { InlineDoc } from "@/features/docs/InlineDoc.js";
import { useLabels } from "@/state/useLabels.js";
import type { LevelFormProps } from "./LevelFormProps.js";
import { ExplainedEntry } from "./rows/ExplainedEntry.js";
import { MappingEntryRow } from "./rows/MappingEntryRow.js";
import { ReferenceEntryRow } from "./rows/ReferenceEntryRow.js";
import { ValueEntryRow } from "./rows/ValueEntryRow.js";

/**
 * The rows of one level of keys of a file: at the top of the file, the references of its defaults list first, then the
 * keys holding values, then the keys holding keys, which open as the next level. Only rows matching the filter are
 * listed.
 *
 * @returns The rows.
 */
export function LevelForm({
  draft,
  level,
  filePath,
  filter,
  rows,
  checked,
  onCheck,
  keysFixedReason,
  onChange,
  onNavigate,
  docs,
  docPlacement,
  optionsByFolder,
  filePaths,
  finalValues,
  onOpenFile,
}: LevelFormProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const isTop: boolean = level.length === 0;
  const keys: readonly FileEntry[] = draft.entriesAt(level) ?? [];
  const all: readonly FileEntry[] = isTop ? withoutDefaults(keys) : keys;
  const allReferences: readonly ConfigReference[] = isTop ? draft.references : [];
  const entries: readonly FileEntry[] = all.filter((entry: FileEntry) => passesFilter(entry.key, filter));
  const references: readonly ConfigReference[] = allReferences.filter((reference: ConfigReference) => passesFilter(reference.name, filter));
  const values: readonly FileValueEntry[] = entries.filter((entry: FileEntry): entry is FileValueEntry => entry.kind === "value");
  const mappings: readonly FileMappingEntry[] = entries.filter((entry: FileEntry): entry is FileMappingEntry => entry.kind === "mapping");
  const shownCount: number = entries.length + references.length;
  const totalCount: number = all.length + allReferences.length;
  const isFiltered: boolean = filter.trim() !== "";
  const checkProps = (entry: CheckedEntry) =>
    ({
      isChecked: checked.some((candidate: CheckedEntry) => candidate.kind === entry.kind && candidate.key === entry.key),
      onCheck: (isNowChecked: boolean) => onCheck(entry, isNowChecked),
      checkDisabledReason: keysFixedReason,
    }) as const;
  const docProps = { docs, docPlacement } as const;

  return (
    <>
      {isFiltered ? <p className="hui-editor-note">{labels.shownCount(shownCount, totalCount)}</p> : null}
      <InlineDoc docs={docs} placement={docPlacement} topic={FILE_TOPIC} />
      {values.length + references.length === 0 ? null : (
        // Each control is named by its own key, so the headings are for the eye only.
        <div className="hui-entry-columns" aria-hidden="true">
          <span>{labels.columns.key}</span>
          <span>{labels.columns.type}</span>
          <span>{labels.columns.value}</span>
        </div>
      )}
      <div ref={rows}>
        <div className="hui-entries" onFocus={docs.followFocus}>
          {references.map((reference: ConfigReference) => {
            const folderPath: string = referenceFolderPathOf(filePath, reference);
            return (
              <ExplainedEntry
                key={`reference:${reference.key}`}
                docKey={referenceDocKeyOf(docs.doc, reference)}
                name={reference.name}
                {...docProps}
              >
                {(docButton) => (
                  <ReferenceEntryRow
                    reference={reference}
                    options={optionsByFolder.get(folderPath) ?? []}
                    {...checkProps({ kind: "reference", key: reference.key })}
                    onChoose={(option: string) => onChange((latest: FileDraft) => latest.withReferenceOption(reference.key, option))}
                    onOpen={referenceOpeningOf(reference, folderPath, filePaths, onOpenFile, labels)}
                    query={filter}
                    docButton={docButton}
                  />
                )}
              </ExplainedEntry>
            );
          })}
          {values.map((entry: FileValueEntry) => (
            <ExplainedEntry key={`key:${entry.key}`} docKey={docKeyOf(level, entry.key)} name={entry.key} {...docProps}>
              {(docButton) => (
                <ValueEntryRow
                  entry={entry}
                  {...checkProps({ kind: "key", key: entry.key })}
                  onChange={(type: WritableEntryType, value: JsonValue) =>
                    onChange((latest: FileDraft) => latest.withValue([...level, entry.key], type, value))
                  }
                  finalValue={finalValues?.of([...level, entry.key])}
                  onOpenFile={onOpenFile}
                  query={filter}
                  docButton={docButton}
                />
              )}
            </ExplainedEntry>
          ))}
        </div>
        {mappings.length === 0 ? null : (
          <div className="hui-entries hui-mappings" onFocus={docs.followFocus}>
            {mappings.map((entry: FileMappingEntry) => (
              <ExplainedEntry key={`key:${entry.key}`} docKey={docKeyOf(level, entry.key)} name={entry.key} {...docProps}>
                {(docButton) => (
                  <MappingEntryRow
                    entry={entry}
                    {...checkProps({ kind: "key", key: entry.key })}
                    onOpen={() => onNavigate([...level, entry.key])}
                    query={filter}
                    docButton={docButton}
                  />
                )}
              </ExplainedEntry>
            ))}
          </div>
        )}
      </div>
      {shownCount === 0 ? (
        <p className="hui-part-message">{isFiltered && totalCount > 0 ? labels.noMatchingKeys(filter.trim()) : labels.emptyMapping}</p>
      ) : null}
    </>
  );
}
