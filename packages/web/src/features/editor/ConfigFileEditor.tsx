import {
  DEFAULTS_KEY,
  optionsByFolderOf,
  referenceFolderPathOf,
  referenceFoldersOf,
  referencesOf,
  type ConfigFile,
  type ConfigFileContent,
  type ConfigReference,
  type FileDraft,
  type FileEntry,
  type ConfigNode,
  type ConfigSection,
  type ConfigSource,
  type JsonValue,
  type ReferenceDestination,
  type ReferenceFolder,
  type SessionSnapshot,
  type WritableEntryType,
} from "@hydra-ui/core";
import { useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { TooltipLayer } from "@/components/TooltipLayer.js";
import type { AutoSave } from "@/behaviors/AutoSave.js";
import type { ConfigFileHandle } from "@/behaviors/ConfigFileHandle.js";
import type { FileDocHandle } from "@/behaviors/FileDocHandle.js";
import type { OutsideChange } from "@/behaviors/OutsideChange.js";
import { useAutoSave } from "@/behaviors/useAutoSave.js";
import { useConfigFile } from "@/behaviors/useConfigFile.js";
import { useFileDoc } from "@/behaviors/useFileDoc.js";
import { useOutsideChange } from "@/behaviors/useOutsideChange.js";
import { useSessionSnapshot } from "@/behaviors/useSessionSnapshot.js";
import { docKeysOf } from "@/domain/docs/docKeysOf.js";
import { referenceDocKeyOf } from "@/domain/docs/referenceDocKeyOf.js";
import { FILE_TOPIC, type DocTopic } from "@/domain/docs/DocTopic.js";
import { isSameTopic } from "@/domain/docs/isSameTopic.js";
import { topicIdOf } from "@/domain/docs/topicIdOf.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import { passesFilter } from "@/domain/filter/findMatch.js";
import { filePackageOf } from "@/domain/references/filePackageOf.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { DocButton } from "@/features/docs/DocButton.js";
import { DocPage } from "@/features/docs/DocPage.js";
import { DocPane } from "@/features/docs/DocPane.js";
import { TopicDoc } from "@/features/docs/TopicDoc.js";
import { YamlLines } from "@/features/source/YamlLines.js";
import { PartStyles } from "@/theme/PartStyles.js";
import { AddEntryForm } from "./AddEntryForm.js";
import type { CheckedEntry } from "./CheckedEntry.js";
import type { ConfigFileEditorProps } from "./ConfigFileEditorProps.js";
import { DeleteConfirmation } from "./DeleteConfirmation.js";
import { EditorHeader } from "./EditorHeader.js";
import type { EditorView } from "./EditorView.js";
import { MappingEntryRow } from "./MappingEntryRow.js";
import { OutsideChangeNotice } from "./OutsideChangeNotice.js";
import { ReferenceEntryRow } from "./ReferenceEntryRow.js";
import { ReferenceResult } from "./ReferenceResult.js";
import { SaveFailureNotice } from "./SaveFailureNotice.js";
import { ValueEntryRow } from "./ValueEntryRow.js";

const NO_CHECKED: readonly CheckedEntry[] = [];
const NO_FILES: readonly ConfigFile[] = [];

/**
 * One YAML file of the config directory as a form, one level of keys at a time: keys holding values are edited in
 * place, and keys holding keys open as the next level. At the top of the file, the configs its defaults list refers to
 * come first, each as the key it is placed at with the file it refers to, which can be switched to another file of the
 * same folder; the defaults list itself is not shown. Keys are added at the end of a level and deleted by checking
 * them, after a confirmation; where the server lets only values be set and options be chosen, those controls stay in
 * place, disabled, saying why. Each change is saved to the file as soon as it is made; a failed save is reported with
 * ways to try again or drop the change. When the file is changed somewhere else, a notice offers the latest content,
 * listing the changed lines if changes are still waiting to be saved. Where the server has explanations of the file,
 * keys explained carry a button opening theirs where `docPlacement` says, and the header one opening the file's.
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
  const composedRoot: ConfigSection | undefined = snapshot.document?.root;
  const topKeys: ReadonlySet<string> = useMemo(
    () => new Set((composedRoot?.children ?? []).map((node: ConfigNode) => node.key)),
    [composedRoot],
  );
  const file: ConfigFileHandle = useConfigFile(session, path);
  const content: ConfigFileContent | undefined = file.state.kind === "loaded" ? file.state.content : undefined;
  const outside: OutsideChange | undefined = useOutsideChange(session, content);
  const saving: AutoSave = useAutoSave(session, file, recorder);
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
  const storedLevel: readonly string[] = path === undefined ? [] : (levels.get(path) ?? []);
  const level: readonly string[] = draft?.entriesAt(storedLevel) === undefined ? [] : storedLevel;
  // Saving gives the file a new revision, so a level is told by its path alone and stays open across saves.
  const scope: string = `${content?.path ?? ""}\n${level.join("\n")}`;
  const checkedEntries: readonly CheckedEntry[] = checked.scope === scope ? checked.entries : NO_CHECKED;

  const navigate = (to: readonly string[]): void => {
    if (path !== undefined) {
      setLevels((previous: ReadonlyMap<string, readonly string[]>) => new Map(previous).set(path, to));
    }
    setAddingScope(undefined);
  };
  // A change the keys cannot take is refused with its reason instead of being saved.
  const change = (draftChange: (current: FileDraft) => FileDraft): string | undefined => {
    const error: Error | undefined = saving.change(draftChange);
    setRefusal(error === undefined || path === undefined ? undefined : { path, message: error.message });
    return error?.message;
  };
  const isChecked = (entry: CheckedEntry): boolean =>
    checkedEntries.some((candidate: CheckedEntry) => candidate.kind === entry.kind && candidate.key === entry.key);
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
  const docButtonOf = (topic: DocTopic, name: string): ReactNode =>
    docs.hasDoc(topic) ? (
      <DocButton topic={topic} name={name} isOpen={isSameTopic(docs.topic, topic)} onClick={() => docs.show(topic)} labels={labels} />
    ) : undefined;
  const inlineDoc = (topic: DocTopic): ReactNode =>
    docPlacement === "inline" && docs.doc !== undefined && isSameTopic(docs.topic, topic) ? (
      <div className="hui-doc-inline">
        <TopicDoc doc={docs.doc} topic={topic} hasHeading unmatched={docs.unmatched} labels={labels} />
      </div>
    ) : null;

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
            docButton={view === "form" ? docButtonOf(FILE_TOPIC, fileName) : undefined}
            returnTo={openedFrom === undefined || onReturn === undefined ? undefined : { path: openedFrom, onReturn }}
            labels={labels}
          />
          {outside === undefined || content === undefined ? null : (
            <OutsideChangeNotice change={outside} shownText={content.text} hasDraft={hasUnsaved} onLoad={loadLatest} labels={labels} />
          )}
          {refusal === undefined || refusal.path !== path ? null : (
            <div className="hui-notice" data-tone="warning" role="alert">
              <span className="hui-notice-message">
                <Icon name="warning" />
                {labels.changeRefused(refusal.message)}
              </span>
              <span className="hui-notice-actions">
                <button type="button" className="hui-button" onClick={() => setRefusal(undefined)}>
                  {labels.dismiss}
                </button>
              </span>
            </div>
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
          <DocPane docs={docs} placement={docPlacement} anchor={docAnchor ?? root} fileName={fileName} labels={labels} />
          {draft === undefined ? null : (
            <DeleteConfirmation
              isOpen={confirmingScope === scope && checkedEntries.length > 0 && keysFixedReason === undefined}
              keys={checkedEntries.map((entry: CheckedEntry) => checkedNameOf(entry, draft))}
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
        return docPlacement === "page" && docs.doc !== undefined && docs.topic !== undefined ? (
          <DocPage topicKey={topicIdOf(docs.topic)} backLabel={labels.backToKeys(level.at(-1) ?? fileName)} onBack={docs.close}>
            <TopicDoc doc={docs.doc} topic={docs.topic} hasHeading unmatched={docs.unmatched} labels={labels} />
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

  function checkedNameOf(entry: CheckedEntry, current: FileDraft): string {
    switch (entry.kind) {
      case "key":
        return entry.key;
      case "reference":
        return current.references.find((reference: ConfigReference) => reference.key === entry.key)?.name ?? entry.key;
      default: {
        const unreachable: never = entry;
        throw new TypeError(`Unknown checked entry: ${JSON.stringify(unreachable)}`);
      }
    }
  }

  function form(current: FileDraft): ReactElement {
    const isTop: boolean = level.length === 0;
    const keys: readonly FileEntry[] = current.entriesAt(level) ?? [];
    const all: readonly FileEntry[] = isTop ? keys.filter((entry: FileEntry) => entry.key !== DEFAULTS_KEY) : keys;
    const allReferences: readonly ConfigReference[] = isTop ? current.references : [];
    const entries: readonly FileEntry[] = all.filter((entry: FileEntry) => passesFilter(entry.key, filter));
    const references: readonly ConfigReference[] = allReferences.filter((reference: ConfigReference) =>
      passesFilter(reference.name, filter),
    );
    const shownCount: number = entries.length + references.length;
    const isFiltered: boolean = filter.trim() !== "";
    const pathOf = (key: string): readonly string[] => [...level, key];
    const filePath: string = content?.path ?? "";
    const referenceFolders: readonly ReferenceFolder[] | undefined = isTop ? referenceFoldersOf(optionsByFolder, filePath) : undefined;
    const sources: ConfigSource | undefined = snapshot.document?.sources;
    const filePackage: string | undefined = sources === undefined ? undefined : filePackageOf(sources, filePath);
    const filePaths: ReadonlySet<string> = new Set(files.map((candidate: ConfigFile) => candidate.path));
    const checkProps = (entry: CheckedEntry) =>
      ({
        isChecked: isChecked(entry),
        onCheck: (isNowChecked: boolean) => check(entry, isNowChecked),
        checkDisabledReason: keysFixedReason,
      }) as const;
    // Each row sits in a box naming its key, which the split pane follows and inline explanations open under.
    const explained = (reactKey: string, docKey: string, name: string, row: (docButton: ReactNode) => ReactElement): ReactElement => {
      const topic: DocTopic = { kind: "key", key: docKey };
      return (
        <div key={reactKey} className="hui-doc-anchor" data-doc-key={docKey}>
          {row(docButtonOf(topic, name))}
          {inlineDoc(topic)}
        </div>
      );
    };
    return (
      <>
        {isFiltered ? <p className="hui-editor-note">{labels.shownCount(shownCount, all.length + allReferences.length)}</p> : null}
        {inlineDoc(FILE_TOPIC)}
        <div className="hui-entries" onFocus={docs.followFocus}>
          {references.map((reference: ConfigReference) => {
            const folderPath: string = referenceFolderPathOf(filePath, reference);
            const referencedFile: string | undefined = reference.isChoosable ? `${folderPath}/${reference.option}.yaml` : undefined;
            return explained(
              `reference:${reference.key}`,
              referenceDocKeyOf(docs.doc, reference),
              reference.name,
              (docButton: ReactNode) => (
                <ReferenceEntryRow
                  reference={reference}
                  options={optionsByFolder.get(folderPath) ?? []}
                  {...checkProps({ kind: "reference", key: reference.key })}
                  onChoose={(option: string) => change((latest: FileDraft) => latest.withReferenceOption(reference.key, option))}
                  onOpen={
                    onOpenFile !== undefined && referencedFile !== undefined && filePaths.has(referencedFile)
                      ? () => onOpenFile(referencedFile)
                      : undefined
                  }
                  query={filter}
                  docButton={docButton}
                  labels={labels}
                />
              ),
            );
          })}
          {entries.map((entry: FileEntry) =>
            entry.kind === "value"
              ? explained(`key:${entry.key}`, pathOf(entry.key).join("."), entry.key, (docButton: ReactNode) => (
                  <ValueEntryRow
                    entry={entry}
                    {...checkProps({ kind: "key", key: entry.key })}
                    onChange={(type: WritableEntryType, value: JsonValue) =>
                      change((latest: FileDraft) => latest.withValue(pathOf(entry.key), type, value))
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
          <div className="hui-entries hui-mappings" onFocus={docs.followFocus}>
            {entries.map((entry: FileEntry) =>
              entry.kind === "mapping"
                ? explained(`key:${entry.key}`, pathOf(entry.key).join("."), entry.key, (docButton: ReactNode) => (
                    <MappingEntryRow
                      entry={entry}
                      {...checkProps({ kind: "key", key: entry.key })}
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
        <AddEntryForm
          isOpen={addingScope === scope && keysFixedReason === undefined}
          siblings={keys}
          onOpen={() => setAddingScope(scope)}
          onClose={() => setAddingScope(undefined)}
          onAdd={(entry: FileEntry) => change((latest: FileDraft) => latest.withAdded(level, entry))}
          referenceFolders={referenceFolders}
          referenceNames={current.takenNames}
          fileName={fileName}
          onAddReference={(folder: string, option: string, destination: ReferenceDestination) =>
            change((latest: FileDraft) => latest.withReference(folder, option, destination))
          }
          referenceResult={(referencedPath: string, destination: ReferenceDestination) => (
            <ReferenceResult
              session={session}
              path={referencedPath}
              destination={destination}
              fileEntries={current.entries}
              referencedKeys={current.references
                .filter((reference: ConfigReference) => !/@_(here|global)_$/.test(reference.identity))
                .map((reference: ConfigReference) => reference.name)}
              filePackage={filePackage}
              topKeys={topKeys}
              labels={labels}
            />
          )}
          disabledReason={keysFixedReason}
          labels={labels}
        />
      </>
    );
  }
}
