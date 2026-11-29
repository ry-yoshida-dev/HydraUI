import {
  FileDraft,
  type ConfigFileContent,
  type FileEntry,
  type JsonValue,
  type SessionSnapshot,
  type WritableEntryType,
} from "@hydra-ui/core";
import { useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { TooltipLayer } from "@/components/TooltipLayer.js";
import type { ConfigFileHandle } from "@/behaviors/ConfigFileHandle.js";
import { useConfigFile } from "@/behaviors/useConfigFile.js";
import type { OutsideChange } from "@/behaviors/OutsideChange.js";
import { useOutsideChange } from "@/behaviors/useOutsideChange.js";
import { useSessionSnapshot } from "@/behaviors/useSessionSnapshot.js";
import { passesFilter } from "@/domain/filter/findMatch.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { YamlLines } from "@/features/source/YamlLines.js";
import { PartStyles } from "@/theme/PartStyles.js";
import { AddEntryForm } from "./AddEntryForm.js";
import type { ConfigFileEditorProps } from "./ConfigFileEditorProps.js";
import { DeleteConfirmation } from "./DeleteConfirmation.js";
import { EditorHeader } from "./EditorHeader.js";
import type { EditorView } from "./EditorView.js";
import { MappingEntryRow } from "./MappingEntryRow.js";
import { OutsideChangeNotice } from "./OutsideChangeNotice.js";
import { SaveBar } from "./SaveBar.js";
import type { SaveState } from "./SaveState.js";
import { ValueEntryRow } from "./ValueEntryRow.js";

const NO_KEYS: ReadonlySet<string> = new Set();
const IDLE: SaveState = { kind: "idle" };

/**
 * One YAML file of the config directory as a form, one level of keys at a time: keys holding values are edited in
 * place, and keys holding keys open as the next level. Keys are added at the end of a level and deleted by checking
 * them, after a confirmation. Changes stay a draft until saved to the file; each file keeps its own draft while
 * another is shown. When the file is changed somewhere else, a notice offers the latest content, listing the changed
 * lines if there are unsaved edits.
 *
 * @returns The editor.
 */
export function ConfigFileEditor({
  session,
  path,
  isInUse,
  filter = "",
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigFileEditorProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const root = useRef<HTMLElement>(null);
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const file: ConfigFileHandle = useConfigFile(session, path);
  const content: ConfigFileContent | undefined = file.state.kind === "loaded" ? file.state.content : undefined;
  const outside: OutsideChange | undefined = useOutsideChange(session, content);
  const saving = useRef<AbortController | undefined>(undefined);
  const [view, setView] = useState<EditorView>("form");
  const [drafts, setDrafts] = useState<ReadonlyMap<string, FileDraft>>(new Map());
  const [levels, setLevels] = useState<ReadonlyMap<string, readonly string[]>>(new Map());
  const [checked, setChecked] = useState<{ readonly scope: string; readonly keys: ReadonlySet<string> }>({ scope: "", keys: NO_KEYS });
  const [addingScope, setAddingScope] = useState<string | undefined>(undefined);
  const [confirmingScope, setConfirmingScope] = useState<string | undefined>(undefined);
  const [save, setSave] = useState<{ readonly path: string; readonly state: SaveState } | undefined>(undefined);

  const draftKey: string = content === undefined ? "" : `${content.path}\n${content.revision}`;
  const draft: FileDraft | undefined =
    content?.entries === null || content === undefined ? undefined : (drafts.get(draftKey) ?? new FileDraft(content.entries));
  const storedLevel: readonly string[] = path === undefined ? [] : (levels.get(path) ?? []);
  const level: readonly string[] = draft?.entriesAt(storedLevel) === undefined ? [] : storedLevel;
  const scope: string = `${draftKey}\n${level.join("\n")}`;
  const checkedKeys: ReadonlySet<string> = checked.scope === scope ? checked.keys : NO_KEYS;
  const saveState: SaveState = save !== undefined && save.path === path ? save.state : IDLE;

  const update = (next: FileDraft): void => setDrafts((previous: ReadonlyMap<string, FileDraft>) => new Map(previous).set(draftKey, next));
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
  const saveDraft = async (): Promise<void> => {
    if (content === undefined || draft === undefined || draft.changeCount === 0 || saveState.kind === "saving") {
      return;
    }
    const savedPath: string = content.path;
    const controller: AbortController = new AbortController();
    saving.current = controller;
    setSave({ path: savedPath, state: { kind: "saving" } });
    try {
      const saved: ConfigFileContent = await session.editFile(content.path, content.revision, draft.edits, controller.signal);
      file.replace(saved);
      setSave({ path: savedPath, state: IDLE });
    } catch (error: unknown) {
      const message: string = error instanceof Error ? error.message : String(error);
      setSave({ path: savedPath, state: controller.signal.aborted ? IDLE : { kind: "failed", message } });
    } finally {
      if (saving.current === controller) {
        saving.current = undefined;
      }
    }
  };
  const loadLatest = (): void => {
    if (outside?.kind === "changed") {
      discard();
      file.replace(outside.content);
    }
  };
  const discard = (): void => {
    setDrafts((previous: ReadonlyMap<string, FileDraft>) => {
      const next: Map<string, FileDraft> = new Map(previous);
      next.delete(draftKey);
      return next;
    });
    setSave(undefined);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key.toLowerCase() === "s" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void saveDraft();
    }
  };

  return (
    <section
      ref={root}
      className={["hui-part", "hui-file-editor", className].filter(Boolean).join(" ")}
      style={style}
      aria-label={labels.fileText}
      onKeyDown={onKeyDown}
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
            checkedCount={view === "form" && draft !== undefined ? checkedKeys.size : undefined}
            onDelete={() => setConfirmingScope(scope)}
            labels={labels}
          />
          {outside === undefined || content === undefined ? null : (
            <OutsideChangeNotice
              change={outside}
              shownText={content.text}
              hasDraft={draft !== undefined && draft.changeCount > 0}
              onLoad={loadLatest}
              labels={labels}
            />
          )}
          <div className="hui-editor-body">{body()}</div>
          {draft === undefined ? null : (
            <SaveBar
              changeCount={draft.changeCount}
              save={saveState}
              application={snapshot.application}
              isAutoApply={snapshot.isLiveApply}
              hasUnapplied={snapshot.hasPendingChanges}
              isConnected={snapshot.connection.kind === "open"}
              onSave={() => void saveDraft()}
              onCancel={() => saving.current?.abort()}
              onApply={() => session.apply()}
              onDiscard={discard}
              onReload={() => {
                discard();
                file.reload();
              }}
              labels={labels}
            />
          )}
          {draft === undefined ? null : (
            <DeleteConfirmation
              isOpen={confirmingScope === scope && checkedKeys.size > 0}
              keys={[...checkedKeys]}
              onConfirm={() => {
                update(draft.without([...checkedKeys].map((key: string) => [...level, key])));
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
        return draft === undefined || view === "text" ? text(file.state.content, draft === undefined) : form(draft);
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

  function form(current: FileDraft): ReactElement {
    const all: readonly FileEntry[] = current.entriesAt(level) ?? [];
    const entries: readonly FileEntry[] = all.filter((entry: FileEntry) => passesFilter(entry.key, filter));
    const isFiltered: boolean = filter.trim() !== "";
    const pathOf = (key: string): readonly string[] => [...level, key];
    return (
      <>
        {isFiltered ? <p className="hui-editor-note">{labels.shownCount(entries.length, all.length)}</p> : null}
        <div className="hui-entries">
          {entries.map((entry: FileEntry) =>
            entry.kind === "value" ? (
              <ValueEntryRow
                key={entry.key}
                entry={entry}
                state={current.stateOf(pathOf(entry.key))}
                saved={current.savedValueOf(pathOf(entry.key))}
                isChecked={checkedKeys.has(entry.key)}
                onCheck={(isChecked: boolean) => check(entry.key, isChecked)}
                onChange={(type: WritableEntryType, value: JsonValue) => update(current.withValue(pathOf(entry.key), type, value))}
                onReset={() => update(current.withSavedValue(pathOf(entry.key)))}
                query={filter}
                labels={labels}
              />
            ) : null,
          )}
        </div>
        {entries.some((entry: FileEntry) => entry.kind === "mapping") ? (
          <div className="hui-entries hui-mappings">
            {entries.map((entry: FileEntry) =>
              entry.kind === "mapping" ? (
                <MappingEntryRow
                  key={entry.key}
                  entry={entry}
                  isAdded={current.stateOf(pathOf(entry.key)) === "added"}
                  changeCount={current.changesUnder(pathOf(entry.key))}
                  isChecked={checkedKeys.has(entry.key)}
                  onCheck={(isChecked: boolean) => check(entry.key, isChecked)}
                  onOpen={() => navigate(pathOf(entry.key))}
                  query={filter}
                  labels={labels}
                />
              ) : null,
            )}
          </div>
        ) : null}
        {entries.length === 0 ? (
          <p className="hui-part-message">{isFiltered && all.length > 0 ? labels.noMatchingKeys(filter.trim()) : labels.emptyMapping}</p>
        ) : null}
        <AddEntryForm
          isOpen={addingScope === scope}
          siblings={all}
          onOpen={() => setAddingScope(scope)}
          onClose={() => setAddingScope(undefined)}
          onAdd={(entry: FileEntry) => update(current.withAdded(level, entry))}
          labels={labels}
        />
      </>
    );
  }
}
