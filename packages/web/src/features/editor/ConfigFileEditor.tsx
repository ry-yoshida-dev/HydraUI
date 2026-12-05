import {
  finalValuesOf,
  optionsByFolderOf,
  referencesOf,
  type ConfigFile,
  type ConfigFileContent,
  type ConfigNode,
  type ConfigReference,
  type ConfigSection,
  type ConfigDocument,
  type ConfigSource,
  type FileDraft,
  type FileEntry,
  type FinalValues,
  type SessionSnapshot,
} from "@hydra-ui/core";
import { useMemo, useRef, useState, type ReactElement } from "react";

import type { AutoSave } from "@/behaviors/saving/AutoSave.js";
import type { ConfigFileHandle } from "@/behaviors/files/ConfigFileHandle.js";
import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { OutsideChange } from "@/domain/files/OutsideChange.js";
import { useAutoSave } from "@/behaviors/saving/useAutoSave.js";
import { useFileSaver } from "@/behaviors/saving/useFileSaver.js";
import { useConfigFile } from "@/behaviors/files/useConfigFile.js";
import { useFileDoc } from "@/behaviors/docs/useFileDoc.js";
import { useOutsideChange } from "@/behaviors/files/useOutsideChange.js";
import { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";
import { Notice } from "@/components/Notice.js";
import { TooltipLayer } from "@/components/TooltipLayer.js";
import { docKeysOf } from "@/domain/docs/docKeysOf.js";
import { FILE_TOPIC } from "@/domain/docs/DocTopic.js";
import { topicIdOf } from "@/domain/docs/topicIdOf.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { filePackageOf } from "@/domain/references/filePackageOf.js";
import { DocPage } from "@/features/docs/DocPage.js";
import { DocPane } from "@/features/docs/DocPane.js";
import { TopicDoc } from "@/features/docs/TopicDoc.js";
import { TopicDocButton } from "@/features/docs/TopicDocButton.js";
import { YamlLines } from "@/features/source/YamlLines.js";
import type { DraftChange } from "@/state/DraftChange.js";
import type { FileSaver } from "@/state/FileSaver.js";
import { PartStyles } from "@/theme/PartStyles.js";
import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";
import type { CheckedName } from "@/domain/deletion/CheckedName.js";
import type { ConfigFileEditorProps } from "./ConfigFileEditorProps.js";
import { DeleteConfirmation } from "@/features/editor/notices/DeleteConfirmation.js";
import { EditorHeader } from "@/features/editor/header/EditorHeader.js";
import type { EditorView } from "./EditorView.js";
import { LevelForm } from "./LevelForm.js";
import { OutsideChangeNotice } from "@/features/editor/notices/OutsideChangeNotice.js";
import { SaveFailureNotice } from "@/features/editor/notices/SaveFailureNotice.js";

const NO_CHECKED: readonly CheckedEntry[] = [];
const NO_FILES: readonly ConfigFile[] = [];

/**
 * One YAML file of the config directory as a form, one level of keys at a time: keys holding values are edited in
 * place, and keys holding keys open as the next level. At the top of the file, the configs its defaults list refers to
 * come first, each as the key it is placed at with the file it refers to, which can be switched to another file of the
 * same folder; the defaults list itself is not shown. Keys are added at the end of a level and deleted by checking
 * them, after a confirmation; where the server lets only values be set and options be chosen, those controls stay in
 * place, disabled, saying why. Each change is saved to the file as soon as it is made, and a mark beside the file's
 * name tells how saving goes; changes of a file go on being saved after another file is shown, and a failed save is
 * reported with ways to try again or drop the change whenever its file is shown. When the file is changed somewhere
 * else, a notice offers the latest content, listing the changed lines if changes are still waiting to be saved. Where
 * the server has explanations of the file, keys explained carry a button opening theirs where `docPlacement` says, and
 * the header one opening the file's. Each value carries its type, which changes it, and a mark where the config as
 * composed does not take it as written: overridden by a later config, an interpolation unresolved, or `???` not given.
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
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const files: readonly ConfigFile[] = snapshot.document?.files ?? NO_FILES;
  const optionsByFolder: ReadonlyMap<string, readonly string[]> = useMemo(() => optionsByFolderOf(files), [files]);
  const filePaths: ReadonlySet<string> = useMemo(() => new Set(files.map((candidate: ConfigFile) => candidate.path)), [files]);
  const composedRoot: ConfigSection | undefined = snapshot.document?.root;
  const topKeys: ReadonlySet<string> = useMemo(
    () => new Set((composedRoot?.children ?? []).map((node: ConfigNode) => node.key)),
    [composedRoot],
  );
  const file: ConfigFileHandle = useConfigFile(session, path);
  const content: ConfigFileContent | undefined = file.state.kind === "loaded" ? file.state.value : undefined;
  const outside: OutsideChange | undefined = useOutsideChange(session, content);
  const saver: FileSaver = useFileSaver(session, recorder);
  const saving: AutoSave = useAutoSave(saver, content);
  const [view, setView] = useState<EditorView>("form");
  const [levels, setLevels] = useState<ReadonlyMap<string, readonly string[]>>(new Map());
  const [checked, setChecked] = useState<{ readonly scope: string; readonly entries: readonly CheckedEntry[] }>({
    scope: "",
    entries: NO_CHECKED,
  });
  const [addingScope, setAddingScope] = useState<string | undefined>(undefined);
  const [confirmingScope, setConfirmingScope] = useState<string | undefined>(undefined);
  const [refusal, setRefusal] = useState<{ readonly path: string; readonly message: string } | undefined>(undefined);
  const draft: FileDraft | undefined = saving.draft;
  const draftEntries: readonly FileEntry[] | undefined = draft?.entries;
  const docKeys: ReadonlySet<string> = useMemo(
    () => (draftEntries === undefined ? new Set<string>() : docKeysOf(draftEntries, referencesOf(draftEntries))),
    [draftEntries],
  );
  const docs: FileDocHandle = useFileDoc(path, content?.doc ?? null, docKeys, docPlacement, view === "form", root);

  const fileName: string = path === undefined ? "" : splitFilePath(path).name;
  // A server limited to values refuses added and removed keys and references; their controls say so.
  const keysFixedReason: string | undefined = content?.editScope === "values" ? labels.keysFixed : undefined;
  const hasUnsaved: boolean = draft !== undefined && draft.changeCount > 0;
  // Marks of final values come from the config composed from the saved file: while a change waits to be saved, the
  // config is composed again, or the file changed elsewhere, none are shown rather than ones that may be wrong.
  const composed: ConfigDocument | undefined = snapshot.document;
  const isComposedFromShown: boolean =
    composed !== undefined &&
    snapshot.composition.kind === "idle" &&
    saving.progress.kind !== "saving" &&
    !hasUnsaved &&
    outside === undefined &&
    isInUse !== false;
  const contentPath: string | undefined = content?.path;
  const finalValues: FinalValues | undefined = useMemo(
    () => (isComposedFromShown && composed !== undefined && contentPath !== undefined ? finalValuesOf(composed, contentPath) : undefined),
    [isComposedFromShown, composed, contentPath],
  );
  const storedLevel: readonly string[] = path === undefined ? [] : (levels.get(path) ?? []);
  const level: readonly string[] = draft?.entriesAt(storedLevel) === undefined ? [] : storedLevel;
  // Saving gives the file a new revision, so a level is told by its path alone and stays open across saves.
  const scope: string = `${content?.path ?? ""}\n${level.join("\n")}`;
  // Checks of rows no longer there, as after an undo removed the key, are dropped, so the count and the dialog agree.
  const checkedEntries: readonly CheckedEntry[] =
    checked.scope === scope && draft !== undefined
      ? checked.entries.filter((entry: CheckedEntry) => isPresent(entry, draft, level))
      : NO_CHECKED;

  const navigate = (to: readonly string[]): void => {
    if (path !== undefined) {
      setLevels((previous: ReadonlyMap<string, readonly string[]>) => new Map(previous).set(path, to));
    }
    setAddingScope(undefined);
    // An explanation shown in place of the keys belongs to the level left.
    if (docPlacement === "page") {
      docs.close();
    }
  };
  // A change the keys cannot take is refused with its reason instead of being saved.
  const change = (draftChange: DraftChange): void => {
    const error: Error | undefined = saving.change(draftChange);
    setRefusal(error === undefined || path === undefined ? undefined : { path, message: error.message });
  };
  const check = (entry: CheckedEntry, isNowChecked: boolean): void => {
    const others: readonly CheckedEntry[] = checkedEntries.filter(
      (candidate: CheckedEntry) => candidate.kind !== entry.kind || candidate.key !== entry.key,
    );
    setChecked({ scope, entries: isNowChecked ? [...others, entry] : others });
  };
  const deleteChecked = (): void => {
    const removed: readonly (readonly string[])[] = checkedEntries
      .filter((entry: CheckedEntry) => entry.kind === "key")
      .map((entry: CheckedEntry) => [...level, entry.key]);
    const excluded: ReadonlySet<string> = new Set(
      checkedEntries.filter((entry: CheckedEntry) => entry.kind === "reference").map((entry: CheckedEntry) => entry.key),
    );
    change((current: FileDraft) => current.without(removed).withoutReferences(excluded));
    setChecked({ scope, entries: NO_CHECKED });
    setConfirmingScope(undefined);
  };
  const loadLatest = (): void => {
    if (outside?.kind === "changed") {
      saving.discard();
      file.replace(outside.content);
    }
  };

  let body: ReactElement;
  switch (file.state.kind) {
    case "idle":
    case "loading":
      body = (
        <p className="hui-part-message" role="status">
          {labels.loadingFile}
        </p>
      );
      break;
    case "failed":
      body = (
        <p className="hui-part-message" data-tone="danger" role="alert">
          {labels.readFailed(file.state.message)}
        </p>
      );
      break;
    case "loaded": {
      const loaded: ConfigFileContent = file.state.value;
      if (draft === undefined || view === "text") {
        body = (
          <>
            <p className="hui-editor-note">{draft === undefined ? labels.notAMapping : labels.savedTextNote}</p>
            {loaded.text === "" ? (
              <p className="hui-part-message">{labels.emptyFile}</p>
            ) : (
              <YamlLines text={loaded.text} label={loaded.path} />
            )}
          </>
        );
      } else if (docPlacement === "page" && docs.doc !== undefined && docs.topic !== undefined) {
        body = (
          <DocPage topicKey={topicIdOf(docs.topic)} backLabel={labels.backToKeys(level.at(-1) ?? fileName)} onBack={docs.close}>
            <TopicDoc doc={docs.doc} topic={docs.topic} hasHeading unmatched={docs.unmatched} labels={labels} />
          </DocPage>
        );
      } else {
        const sources: ConfigSource | undefined = snapshot.document?.sources;
        body = (
          <LevelForm
            session={session}
            draft={draft}
            level={level}
            filePath={loaded.path}
            fileName={fileName}
            filter={filter}
            checked={checkedEntries}
            onCheck={check}
            keysFixedReason={keysFixedReason}
            onChange={change}
            onAdd={(draftChange: DraftChange) => saving.change(draftChange)?.message}
            onNavigate={navigate}
            isAdding={addingScope === scope}
            onAddingChange={(isAdding: boolean) => setAddingScope(isAdding ? scope : undefined)}
            docs={docs}
            docPlacement={docPlacement}
            optionsByFolder={optionsByFolder}
            filePaths={filePaths}
            filePackage={sources === undefined ? undefined : filePackageOf(sources, loaded.path)}
            topKeys={topKeys}
            finalValues={finalValues}
            onOpenFile={onOpenFile}
            labels={labels}
          />
        );
      }
      break;
    }
    default: {
      const unreachable: never = file.state;
      throw new TypeError(`Unknown file state: ${JSON.stringify(unreachable)}`);
    }
  }

  return (
    <section
      ref={root}
      className={["hui-part", "hui-file-editor", className].filter(Boolean).join(" ")}
      style={style}
      aria-label={labels.fileText}
    >
      <PartStyles />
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
            checkedCount={view === "form" && draft !== undefined ? checkedEntries.length : undefined}
            onDelete={() => setConfirmingScope(scope)}
            deleteDisabledReason={keysFixedReason}
            docButton={
              view === "form" && docs.hasDoc(FILE_TOPIC) ? (
                <TopicDocButton docs={docs} topic={FILE_TOPIC} name={fileName} labels={labels} />
              ) : undefined
            }
            returnTo={openedFrom === undefined || onReturn === undefined ? undefined : { path: openedFrom, onReturn }}
            saveProgress={saving.progress}
            labels={labels}
          />
          {outside === undefined || content === undefined ? null : (
            <OutsideChangeNotice change={outside} shownText={content.text} hasDraft={hasUnsaved} onLoad={loadLatest} labels={labels} />
          )}
          {refusal === undefined || refusal.path !== path ? null : (
            <Notice
              tone="warning"
              message={labels.changeRefused(refusal.message)}
              actions={
                <button type="button" className="hui-button" onClick={() => setRefusal(undefined)}>
                  {labels.dismiss}
                </button>
              }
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
              labels={labels}
            />
          ) : null}
          <div className="hui-editor-body">{body}</div>
          <DocPane docs={docs} placement={docPlacement} anchor={docAnchor ?? root} fileName={fileName} labels={labels} />
          {draft === undefined ? null : (
            <DeleteConfirmation
              isOpen={confirmingScope === scope && checkedEntries.length > 0 && keysFixedReason === undefined}
              entries={checkedEntries.map((entry: CheckedEntry) => checkedNameOf(entry, draft))}
              onConfirm={deleteChecked}
              onCancel={() => setConfirmingScope(undefined)}
              labels={labels}
            />
          )}
        </>
      )}
      <TooltipLayer scope={root} />
    </section>
  );
}

function isPresent(entry: CheckedEntry, draft: FileDraft, level: readonly string[]): boolean {
  switch (entry.kind) {
    case "key":
      return (draft.entriesAt(level) ?? []).some((candidate: FileEntry) => candidate.key === entry.key);
    case "reference":
      return level.length === 0 && draft.references.some((reference: ConfigReference) => reference.key === entry.key);
    default: {
      const unreachable: never = entry;
      throw new TypeError(`Unknown checked entry: ${JSON.stringify(unreachable)}`);
    }
  }
}

function checkedNameOf(entry: CheckedEntry, draft: FileDraft): CheckedName {
  switch (entry.kind) {
    case "key":
      return { kind: "key", name: entry.key };
    case "reference":
      return {
        kind: "reference",
        name: draft.references.find((reference: ConfigReference) => reference.key === entry.key)?.name ?? entry.key,
      };
    default: {
      const unreachable: never = entry;
      throw new TypeError(`Unknown checked entry: ${JSON.stringify(unreachable)}`);
    }
  }
}
