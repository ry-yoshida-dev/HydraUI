import {
  DEFAULTS_KEY,
  folderOptionsOf,
  referenceFolderPathOf,
  referenceFoldersOf,
  referencesOf,
  parseFileDoc,
  type ConfigFile,
  type ConfigFileContent,
  type ConfigReference,
  type FileDoc,
  type FileDraft,
  type FileEntry,
  type JsonValue,
  type ReferenceFolder,
  type SessionSnapshot,
  type WritableEntryType,
} from "@hydra-ui/core";
import { useMemo, useRef, useState, type FocusEvent, type ReactElement, type ReactNode, type RefObject } from "react";

import { TooltipLayer } from "@/components/TooltipLayer.js";
import type { AutoSave } from "@/behaviors/AutoSave.js";
import type { ConfigFileHandle } from "@/behaviors/ConfigFileHandle.js";
import { useConfigFile } from "@/behaviors/useConfigFile.js";
import type { OutsideChange } from "@/behaviors/OutsideChange.js";
import { useAutoSave } from "@/behaviors/useAutoSave.js";
import { useOutsideChange } from "@/behaviors/useOutsideChange.js";
import { useSessionSnapshot } from "@/behaviors/useSessionSnapshot.js";
import { FILE_TOPIC, type DocTopic } from "@/domain/docs/DocTopic.js";
import { isSameTopic } from "@/domain/docs/isSameTopic.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import { passesFilter } from "@/domain/filter/findMatch.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { DocButton } from "@/features/docs/DocButton.js";
import { DocDrawer } from "@/features/docs/DocDrawer.js";
import { DocPage } from "@/features/docs/DocPage.js";
import { DocSplit } from "@/features/docs/DocSplit.js";
import { DocTitle } from "@/features/docs/DocTitle.js";
import { TopicDoc } from "@/features/docs/TopicDoc.js";
import { YamlLines } from "@/features/source/YamlLines.js";
import { PartStyles } from "@/theme/PartStyles.js";
import { AddEntryForm } from "./AddEntryForm.js";
import type { ConfigFileEditorProps } from "./ConfigFileEditorProps.js";
import { DeleteConfirmation } from "./DeleteConfirmation.js";
import { EditorHeader } from "./EditorHeader.js";
import type { EditorView } from "./EditorView.js";
import { MappingEntryRow } from "./MappingEntryRow.js";
import { OutsideChangeNotice } from "./OutsideChangeNotice.js";
import { ReferenceEntryRow } from "./ReferenceEntryRow.js";
import { SaveFailureNotice } from "./SaveFailureNotice.js";
import { ValueEntryRow } from "./ValueEntryRow.js";

const NO_KEYS: ReadonlySet<string> = new Set();
const NO_FILES: readonly ConfigFile[] = [];
// Checked references are told from checked keys by this prefix, which no key read from YAML starts with.
const REFERENCE_MARK: string = "\u0000";

/**
 * One YAML file of the config directory as a form, one level of keys at a time: keys holding values are edited in
 * place, and keys holding keys open as the next level. At the top of the file, the configs its defaults list refers to
 * come first, each as the key it is placed at with the file it refers to, which can be switched to another file of the
 * same folder; the defaults list itself is not shown. Keys are added at the end of a level and deleted by checking
 * them, after a confirmation, unless the server lets only values be set and options be chosen. Each change is saved to
 * the file as soon as it is made; a failed save is reported with ways to try again or drop the change. When the file is
 * changed somewhere else, a notice offers the latest content, listing the changed lines if changes are still waiting to
 * be saved. Where the server has explanations of the file, keys explained carry a button opening theirs where
 * `docPlacement` says, and the header one opening the file's.
 *
 * @returns The editor.
 */
export function ConfigFileEditor({
  session,
  path,
  isInUse,
  onOpenFile,
  recorder,
  filter = "",
  docPlacement = "beside",
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigFileEditorProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const root = useRef<HTMLElement>(null);
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const files: readonly ConfigFile[] = snapshot.document?.files ?? NO_FILES;
  const file: ConfigFileHandle = useConfigFile(session, path);
  const content: ConfigFileContent | undefined = file.state.kind === "loaded" ? file.state.content : undefined;
  const outside: OutsideChange | undefined = useOutsideChange(session, content);
  const saving: AutoSave = useAutoSave(session, file, recorder);
  const [view, setView] = useState<EditorView>("form");
  const [levels, setLevels] = useState<ReadonlyMap<string, readonly string[]>>(new Map());
  const [checked, setChecked] = useState<{ readonly scope: string; readonly keys: ReadonlySet<string> }>({ scope: "", keys: NO_KEYS });
  const [addingScope, setAddingScope] = useState<string | undefined>(undefined);
  const [confirmingScope, setConfirmingScope] = useState<string | undefined>(undefined);
  const [shownDoc, setShownDoc] = useState<{ readonly path: string; readonly topic: DocTopic } | undefined>(undefined);
  const [isSplitCollapsed, setIsSplitCollapsed] = useState<boolean>(false);
  // The drawer sits beside the whole panel when the editor is part of the explorer.
  const docAnchor: RefObject<HTMLElement | null> = useMemo(
    () => ({
      get current(): HTMLElement | null {
        return root.current?.closest<HTMLElement>(".hui-explorer") ?? root.current;
      },
    }),
    [],
  );

  const draft: FileDraft | undefined = saving.draft;
  const docText: string | null = content?.doc ?? null;
  const doc: FileDoc | undefined = useMemo(() => (docText === null ? undefined : parseFileDoc(docText)), [docText]);
  const fileName: string = path === undefined ? "" : splitFilePath(path).name;
  // Explanations go with the form; the split pane explains the file until a key is chosen.
  const docTopic: DocTopic | undefined =
    doc === undefined || view !== "form"
      ? undefined
      : shownDoc?.path === path
        ? shownDoc?.topic
        : docPlacement === "split"
          ? FILE_TOPIC
          : undefined;
  const showDoc = (topic: DocTopic): void => {
    if (path === undefined) {
      return;
    }
    if (docPlacement === "split") {
      setShownDoc({ path, topic });
      setIsSplitCollapsed(false);
      return;
    }
    setShownDoc(isSameTopic(docTopic, topic) ? undefined : { path, topic });
  };
  const closeDoc = (): void => setShownDoc(undefined);
  const hasDoc = (topic: DocTopic): boolean =>
    doc !== undefined && (topic.kind === "file" ? doc.overview !== null : doc.sections.has(topic.key));
  const docButtonOf = (topic: DocTopic, name: string): ReactNode =>
    hasDoc(topic) ? (
      <DocButton name={name} isOpen={isSameTopic(docTopic, topic)} onClick={() => showDoc(topic)} labels={labels} />
    ) : undefined;
  const followFocus = (event: FocusEvent<HTMLElement>): void => {
    const key: string | undefined =
      event.target instanceof Element ? event.target.closest<HTMLElement>("[data-doc-key]")?.dataset["docKey"] : undefined;
    if (docPlacement === "split" && key !== undefined && hasDoc({ kind: "key", key }) && path !== undefined) {
      setShownDoc({ path, topic: { kind: "key", key } });
    }
  };
  const topicDoc = (hasHeading: boolean): ReactNode =>
    doc === undefined || docTopic === undefined ? null : <TopicDoc doc={doc} topic={docTopic} hasHeading={hasHeading} labels={labels} />;
  const docTitle: ReactNode =
    doc === undefined || docTopic === undefined ? null : <DocTitle doc={doc} topic={docTopic} fileName={fileName} />;
  // A server limited to values refuses added and removed keys and references, so the form offers neither.
  const canChangeKeys: boolean = content?.editScope !== "values";
  const hasUnsaved: boolean = draft !== undefined && draft.changeCount > 0;
  const storedLevel: readonly string[] = path === undefined ? [] : (levels.get(path) ?? []);
  const level: readonly string[] = draft?.entriesAt(storedLevel) === undefined ? [] : storedLevel;
  // Saving gives the file a new revision, so a level is told by its path alone and stays open across saves.
  const scope: string = `${content?.path ?? ""}\n${level.join("\n")}`;
  const checkedKeys: ReadonlySet<string> = checked.scope === scope ? checked.keys : NO_KEYS;

  const navigate = (to: readonly string[]): void => {
    if (path !== undefined) {
      setLevels((previous: ReadonlyMap<string, readonly string[]>) => new Map(previous).set(path, to));
    }
    setAddingScope(undefined);
  };
  const check = (key: string, isChecked: boolean): void => {
    const keys: Set<string> = new Set(checkedKeys);
    if (isChecked) {
      keys.add(key);
    } else {
      keys.delete(key);
    }
    setChecked({ scope, keys });
  };
  const loadLatest = (): void => {
    if (outside?.kind === "changed") {
      saving.discard();
      file.replace(outside.content);
    }
  };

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
            checkedCount={view === "form" && draft !== undefined && canChangeKeys ? checkedKeys.size : undefined}
            onDelete={() => setConfirmingScope(scope)}
            docButton={view === "form" ? docButtonOf(FILE_TOPIC, fileName) : undefined}
            labels={labels}
          />
          {outside === undefined || content === undefined ? null : (
            <OutsideChangeNotice change={outside} shownText={content.text} hasDraft={hasUnsaved} onLoad={loadLatest} labels={labels} />
          )}
          {saving.state.kind === "failed" ? (
            <SaveFailureNotice
              message={saving.state.message}
              canRetry={snapshot.connection.kind === "open"}
              onRetry={saving.retry}
              onDiscard={() => {
                saving.discard();
                file.reload();
              }}
              labels={labels}
            />
          ) : null}
          <div className="hui-editor-body">{body()}</div>
          {docPlacement === "split" && docTopic !== undefined ? (
            <DocSplit title={docTitle} isCollapsed={isSplitCollapsed} onCollapsedChange={setIsSplitCollapsed} labels={labels}>
              {topicDoc(false)}
            </DocSplit>
          ) : null}
          {docPlacement === "beside" && docTopic !== undefined ? (
            <DocDrawer anchor={docAnchor} title={docTitle} onClose={closeDoc} labels={labels}>
              {topicDoc(false)}
            </DocDrawer>
          ) : null}
          {draft === undefined ? null : (
            <DeleteConfirmation
              isOpen={confirmingScope === scope && checkedKeys.size > 0}
              keys={[...checkedKeys].map((checkedKey: string) => checkedNameOf(checkedKey, draft))}
              onConfirm={() => {
                const keys: readonly string[] = [...checkedKeys];
                const removed: readonly (readonly string[])[] = keys
                  .filter((checkedKey: string) => !checkedKey.startsWith(REFERENCE_MARK))
                  .map((key: string) => [...level, key]);
                const excluded: ReadonlySet<string> = new Set(
                  keys
                    .filter((checkedKey: string) => checkedKey.startsWith(REFERENCE_MARK))
                    .map((checkedKey: string) => checkedKey.slice(REFERENCE_MARK.length)),
                );
                saving.change((current: FileDraft) => current.without(removed).withoutReferences(excluded));
                setChecked({ scope, keys: NO_KEYS });
                setConfirmingScope(undefined);
              }}
              onCancel={() => setConfirmingScope(undefined)}
              labels={labels}
            />
          )}
        </>
      )}
      <TooltipLayer scope={root} />
    </section>
  );

  function body(): ReactElement {
    switch (file.state.kind) {
      case "idle":
      case "loading":
        return (
          <p className="hui-part-message" role="status">
            {labels.loadingFile}
          </p>
        );
      case "failed":
        return (
          <p className="hui-part-message" data-tone="danger" role="alert">
            {labels.readFailed(file.state.message)}
          </p>
        );
      case "loaded":
        if (draft === undefined || view === "text") {
          return text(file.state.content, draft === undefined);
        }
        return docPlacement === "page" && docTopic !== undefined ? (
          <DocPage backLabel={labels.backToKeys(level.at(-1) ?? fileName)} onBack={closeDoc}>
            {topicDoc(true)}
          </DocPage>
        ) : (
          form(draft)
        );
      default: {
        const unreachable: never = file.state;
        throw new TypeError(`Unknown file state: ${JSON.stringify(unreachable)}`);
      }
    }
  }

  function text(loaded: ConfigFileContent, isNotEditable: boolean): ReactElement {
    return (
      <>
        <p className="hui-editor-note">{isNotEditable ? labels.notAMapping : labels.savedTextNote}</p>
        {loaded.text === "" ? <p className="hui-part-message">{labels.emptyFile}</p> : <YamlLines text={loaded.text} label={loaded.path} />}
      </>
    );
  }

  function checkedNameOf(checkedKey: string, current: FileDraft): string {
    if (!checkedKey.startsWith(REFERENCE_MARK)) {
      return checkedKey;
    }
    const key: string = checkedKey.slice(REFERENCE_MARK.length);
    return referencesOf(current.entries).find((reference: ConfigReference) => reference.key === key)?.name ?? key;
  }

  function form(current: FileDraft): ReactElement {
    const isTop: boolean = level.length === 0;
    const keys: readonly FileEntry[] = current.entriesAt(level) ?? [];
    const all: readonly FileEntry[] = isTop ? keys.filter((entry: FileEntry) => entry.key !== DEFAULTS_KEY) : keys;
    const allReferences: readonly ConfigReference[] = isTop ? referencesOf(current.entries) : [];
    const entries: readonly FileEntry[] = all.filter((entry: FileEntry) => passesFilter(entry.key, filter));
    const references: readonly ConfigReference[] = allReferences.filter((reference: ConfigReference) =>
      passesFilter(reference.name, filter),
    );
    const shownCount: number = entries.length + references.length;
    const isFiltered: boolean = filter.trim() !== "";
    const pathOf = (key: string): readonly string[] => [...level, key];
    const filePath: string = content?.path ?? "";
    const takenNames: ReadonlySet<string> = new Set([
      ...all.map((entry: FileEntry) => entry.key),
      ...allReferences.flatMap((reference: ConfigReference) => [reference.key, reference.name]),
    ]);
    const referenceFolders: readonly ReferenceFolder[] | undefined = isTop ? referenceFoldersOf(files, filePath, takenNames) : undefined;
    const filePaths: ReadonlySet<string> = new Set(files.map((file: ConfigFile) => file.path));
    const checkerOf = (checkedKey: string): ((isChecked: boolean) => void) | undefined =>
      canChangeKeys ? (isChecked: boolean) => check(checkedKey, isChecked) : undefined;
    // Each row sits in a box naming its key, which the split pane follows and inline explanations open under.
    const explained = (reactKey: string, docKey: string, name: string, row: (docButton: ReactNode) => ReactElement): ReactElement => {
      const topic: DocTopic = { kind: "key", key: docKey };
      return (
        <div key={reactKey} className="hui-doc-anchor" data-doc-key={docKey}>
          {row(docButtonOf(topic, name))}
          {docPlacement === "inline" && isSameTopic(docTopic, topic) ? <div className="hui-doc-inline">{topicDoc(true)}</div> : null}
        </div>
      );
    };
    return (
      <>
        {isFiltered ? <p className="hui-editor-note">{labels.shownCount(shownCount, all.length + allReferences.length)}</p> : null}
        {docPlacement === "inline" && docTopic?.kind === "file" ? <div className="hui-doc-inline">{topicDoc(true)}</div> : null}
        <div className="hui-entries" onFocus={followFocus}>
          {references.map((reference: ConfigReference) => {
            const folderPath: string = referenceFolderPathOf(filePath, reference);
            const referencedFile: string = `${folderPath}/${reference.option}.yaml`;
            const checkedKey: string = `${REFERENCE_MARK}${reference.key}`;
            return explained(checkedKey, reference.key, reference.name, (docButton: ReactNode) => (
              <ReferenceEntryRow
                reference={reference}
                options={folderOptionsOf(files, folderPath)}
                isChecked={checkedKeys.has(checkedKey)}
                onCheck={checkerOf(checkedKey)}
                onChoose={(option: string) => saving.change((latest: FileDraft) => latest.withReferenceOption(reference.key, option))}
                onOpen={onOpenFile !== undefined && filePaths.has(referencedFile) ? () => onOpenFile(referencedFile) : undefined}
                query={filter}
                docButton={docButton}
                labels={labels}
              />
            ));
          })}
          {entries.map((entry: FileEntry) =>
            entry.kind === "value"
              ? explained(entry.key, pathOf(entry.key).join("."), entry.key, (docButton: ReactNode) => (
                  <ValueEntryRow
                    entry={entry}
                    isChecked={checkedKeys.has(entry.key)}
                    onCheck={checkerOf(entry.key)}
                    onChange={(type: WritableEntryType, value: JsonValue) =>
                      saving.change((latest: FileDraft) => latest.withValue(pathOf(entry.key), type, value))
                    }
                    query={filter}
                    docButton={docButton}
                    labels={labels}
                  />
                ))
              : null,
          )}
        </div>
        {entries.some((entry: FileEntry) => entry.kind === "mapping") ? (
          <div className="hui-entries hui-mappings" onFocus={followFocus}>
            {entries.map((entry: FileEntry) =>
              entry.kind === "mapping"
                ? explained(entry.key, pathOf(entry.key).join("."), entry.key, (docButton: ReactNode) => (
                    <MappingEntryRow
                      entry={entry}
                      isChecked={checkedKeys.has(entry.key)}
                      onCheck={checkerOf(entry.key)}
                      onOpen={() => navigate(pathOf(entry.key))}
                      query={filter}
                      docButton={docButton}
                      labels={labels}
                    />
                  ))
                : null,
            )}
          </div>
        ) : null}
        {shownCount === 0 ? (
          <p className="hui-part-message">
            {isFiltered && all.length + allReferences.length > 0 ? labels.noMatchingKeys(filter.trim()) : labels.emptyMapping}
          </p>
        ) : null}
        {canChangeKeys ? (
          <AddEntryForm
            isOpen={addingScope === scope}
            siblings={keys}
            onOpen={() => setAddingScope(scope)}
            onClose={() => setAddingScope(undefined)}
            onAdd={(entry: FileEntry) => saving.change((latest: FileDraft) => latest.withAdded(level, entry))}
            referenceFolders={referenceFolders}
            onAddReference={(folder: string, option: string) => saving.change((latest: FileDraft) => latest.withReference(folder, option))}
            labels={labels}
          />
        ) : null}
      </>
    );
  }
}
