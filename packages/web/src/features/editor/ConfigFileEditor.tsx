import {
  referencesOf,
  type ConfigFileContent,
  type FileDraft,
  type FileEntry,
  type FinalValues,
  type SessionSnapshot,
} from "@hydra-ui/core";
import { useContext, useMemo, useRef, useState, type ReactElement } from "react";

import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import { useFileDoc } from "@/behaviors/docs/useFileDoc.js";
import type { CheckedRows } from "@/behaviors/editor/CheckedRows.js";
import type { ConfigLookups } from "@/behaviors/editor/ConfigLookups.js";
import type { DraftChanges } from "@/behaviors/editor/DraftChanges.js";
import type { LevelNavigation } from "@/behaviors/editor/LevelNavigation.js";
import { useCheckedRows } from "@/behaviors/editor/useCheckedRows.js";
import { useConfigLookups } from "@/behaviors/editor/useConfigLookups.js";
import { useDraftChanges } from "@/behaviors/editor/useDraftChanges.js";
import { useFinalValues } from "@/behaviors/editor/useFinalValues.js";
import { useFocusKept } from "@/behaviors/editor/useFocusKept.js";
import { useLevels } from "@/behaviors/editor/useLevels.js";
import { useLevelState } from "@/behaviors/editor/useLevelState.js";
import type { ConfigFileHandle } from "@/behaviors/files/ConfigFileHandle.js";
import { useConfigFile } from "@/behaviors/files/useConfigFile.js";
import { useOutsideChange } from "@/behaviors/files/useOutsideChange.js";
import type { AutoSave } from "@/behaviors/saving/AutoSave.js";
import { useAutoSave } from "@/behaviors/saving/useAutoSave.js";
import { useFileSaver } from "@/behaviors/saving/useFileSaver.js";
import { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";
import { InsidePartContext } from "@/components/InsidePartContext.js";
import { Notice } from "@/components/Notice.js";
import { PartRoot } from "@/components/PartRoot.js";
import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";
import { checkedNameOf } from "@/domain/deletion/checkedNameOf.js";
import { withoutChecked } from "@/domain/deletion/withoutChecked.js";
import { docKeysOf } from "@/domain/docs/docKeysOf.js";
import { FILE_TOPIC } from "@/domain/docs/DocTopic.js";
import type { OutsideChange } from "@/domain/files/OutsideChange.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import type { LevelAddress } from "@/domain/levels/LevelAddress.js";
import { DocPane } from "@/features/docs/DocPane.js";
import { TopicDocButton } from "@/features/docs/TopicDocButton.js";
import type { FileSaver } from "@/state/FileSaver.js";
import { AddEntrySlot } from "./adding/AddEntrySlot.js";
import type { ConfigFileEditorProps } from "./ConfigFileEditorProps.js";
import { EditorBody } from "./EditorBody.js";
import type { EditorView } from "./EditorView.js";
import { EditorHeader } from "./header/EditorHeader.js";
import { LevelForm } from "./LevelForm.js";
import { DeleteConfirmation } from "./notices/DeleteConfirmation.js";
import { OutsideChangeNotice } from "./notices/OutsideChangeNotice.js";
import { SaveFailureNotice } from "./notices/SaveFailureNotice.js";

const NO_DOC_KEYS: ReadonlySet<string> = new Set();

/**
 * One YAML file of the config directory as a form, one level of keys at a time, saving each change as soon as it is
 * made. Changes of a file go on being saved after another file is shown, and a failed save is offered again whenever
 * its file is shown. Where the server lets only values be set, the controls adding and deleting keys stay in place,
 * disabled, saying why. Values are marked where the config as composed does not take them as written; the marks are
 * left out while they may be wrong, as while a change waits to be saved. Drawn on its own, it also tells when the server
 * could not compose the config, which leaves the marks out.
 *
 * @returns The editor.
 */
export function ConfigFileEditor({
  session,
  path,
  isInUse,
  onOpenFile,
  openedFrom,
  onReturn,
  recorder,
  filter = "",
  docPlacement = "beside",
  docAnchor,
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigFileEditorProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const root = useRef<HTMLElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const isInsidePart: boolean = useContext(InsidePartContext);
  const addButton = useRef<HTMLButtonElement>(null);
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const file: ConfigFileHandle = useConfigFile(session, path, { shouldKeepOnReconnect: true });
  const content: ConfigFileContent | undefined = file.state.kind === "loaded" ? file.state.value : undefined;
  const lookups: ConfigLookups = useConfigLookups(snapshot, content?.path);
  const outside: OutsideChange | undefined = useOutsideChange(session, content);
  const saver: FileSaver = useFileSaver(session, recorder);
  const saving: AutoSave = useAutoSave(saver, content);
  const draft: FileDraft | undefined = saving.draft;
  const changes: DraftChanges = useDraftChanges(saving, path);
  const [view, setView] = useState<EditorView>("form");
  const draftEntries: readonly FileEntry[] | undefined = draft?.entries;
  const docKeys: ReadonlySet<string> = useMemo(
    () => (draftEntries === undefined ? NO_DOC_KEYS : docKeysOf(draftEntries, referencesOf(draftEntries))),
    [draftEntries],
  );
  const docs: FileDocHandle = useFileDoc({
    path,
    docText: content?.doc ?? null,
    keys: docKeys,
    placement: docPlacement,
    isShown: view === "form",
    root,
  });
  const levels: LevelNavigation = useLevels(path, draft);
  const level: readonly string[] = levels.level;
  const contentPath: string = content?.path ?? "";
  const address: LevelAddress = useMemo(() => ({ filePath: contentPath, level }), [contentPath, level]);
  const checks: CheckedRows = useCheckedRows(address, draft);
  const [isAdding, setAdding] = useLevelState<boolean>(address, false);
  const [isConfirming, setConfirming] = useLevelState<boolean>(address, false);
  useFocusKept(address, isAdding, rows, addButton);
  const hasUnsaved: boolean = draft !== undefined && draft.changeCount > 0;
  const finalValues: FinalValues | undefined = useFinalValues({
    snapshot,
    path: content?.path,
    isSaving: saving.progress.kind === "saving",
    hasUnsaved,
    isChangedElsewhere: outside !== undefined,
    isInUse,
  });
  const fileName: string = path === undefined ? "" : splitFilePath(path).name;
  // A server limited to values refuses added and removed keys and references; their controls say so.
  const keysFixedReason: string | undefined = content?.editScope === "values" ? labels.keysFixed : undefined;

  const navigate = (to: readonly string[]): void => {
    levels.show(to);
    setAdding(false);
    // An explanation shown in place of the keys belongs to the level left.
    if (docPlacement === "page") {
      docs.close();
    }
  };
  const deleteChecked = (): void => {
    changes.change((current: FileDraft) => withoutChecked(current, checks.entries, level));
    checks.clear();
    setConfirming(false);
  };
  const loadLatest = (): void => {
    if (outside?.kind === "changed") {
      saving.discard();
      file.replace(outside.content);
    }
  };

  return (
    <PartRoot
      root={root}
      partClassName="hui-file-editor"
      className={className}
      style={style}
      labels={labels}
      resetKey={file.state}
      label={labels.fileText}
    >
      {path === undefined ? (
        <p className="hui-part-message">{labels.noFileChosen}</p>
      ) : (
        <>
          <EditorHeader
            path={path}
            level={view === "form" ? level : []}
            isInUse={isInUse}
            view={view}
            onViewChange={setView}
            onNavigate={navigate}
            checkedCount={view === "form" && draft !== undefined ? checks.entries.length : undefined}
            onDelete={() => setConfirming(true)}
            deleteDisabledReason={keysFixedReason}
            docButton={
              view === "form" && docs.hasDoc(FILE_TOPIC) ? <TopicDocButton docs={docs} topic={FILE_TOPIC} name={fileName} /> : undefined
            }
            returnTo={openedFrom === undefined || onReturn === undefined ? undefined : { path: openedFrom, onReturn }}
            saveProgress={saving.progress}
          />
          {outside === undefined || content === undefined ? null : (
            <OutsideChangeNotice change={outside} shownText={content.text} hasDraft={hasUnsaved} onLoad={loadLatest} />
          )}
          {changes.refusal === undefined ? null : (
            <Notice
              tone="warning"
              message={labels.changeRefused(changes.refusal)}
              onDismiss={changes.dismissRefusal}
              dismissLabel={labels.dismiss}
            />
          )}
          {saving.progress.kind === "failed" ? (
            <SaveFailureNotice
              message={saving.progress.message}
              canRetry={snapshot.connection.kind === "open"}
              onRetry={saving.retry}
              onDiscard={() => {
                saving.discard();
                file.reload();
              }}
            />
          ) : null}
          {!isInsidePart && snapshot.composition.kind === "failed" ? (
            <Notice tone="danger" message={labels.compositionFailed(snapshot.composition.message)} />
          ) : null}
          <div className="hui-editor-body">
            <EditorBody
              file={file.state}
              draft={draft}
              view={view}
              docs={docs}
              docPlacement={docPlacement}
              backLabel={labels.backToKeys(level.at(-1) ?? fileName)}
              renderForm={(loaded: ConfigFileContent, shownDraft: FileDraft) => (
                <>
                  <LevelForm
                    draft={shownDraft}
                    level={level}
                    filePath={loaded.path}
                    filter={filter}
                    rows={rows}
                    checked={checks.entries}
                    onCheck={checks.check}
                    keysFixedReason={keysFixedReason}
                    onChange={changes.change}
                    onNavigate={navigate}
                    docs={docs}
                    docPlacement={docPlacement}
                    optionsByFolder={lookups.optionsByFolder}
                    filePaths={lookups.filePaths}
                    finalValues={finalValues}
                    onOpenFile={onOpenFile}
                  />
                  <AddEntrySlot
                    session={session}
                    draft={shownDraft}
                    level={level}
                    filePath={loaded.path}
                    fileName={fileName}
                    filePackage={lookups.filePackage}
                    topKeys={lookups.topKeys}
                    optionsByFolder={lookups.optionsByFolder}
                    keysFixedReason={keysFixedReason}
                    isAdding={isAdding}
                    onAddingChange={setAdding}
                    onAdd={changes.add}
                    addButton={addButton}
                  />
                </>
              )}
            />
          </div>
          <DocPane docs={docs} placement={docPlacement} anchor={docAnchor ?? root} fileName={fileName} />
          {draft === undefined ? null : (
            <DeleteConfirmation
              isOpen={isConfirming && checks.entries.length > 0 && keysFixedReason === undefined}
              entries={checks.entries.map((entry: CheckedEntry) => checkedNameOf(entry, draft))}
              onConfirm={deleteChecked}
              onCancel={() => setConfirming(false)}
            />
          )}
        </>
      )}
    </PartRoot>
  );
}
