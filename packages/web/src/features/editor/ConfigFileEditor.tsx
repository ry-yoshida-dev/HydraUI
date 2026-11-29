import { FileDraft, type ConfigFileContent, type FileEntry, type JsonValue, type WritableEntryType } from "@hydra-ui/core";
import { useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { TooltipLayer } from "../controls/TooltipLayer.js";
import type { ConfigFileHandle } from "../hooks/ConfigFileHandle.js";
import { useConfigFile } from "../hooks/useConfigFile.js";
import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import { explorerLabelsOf } from "../labels/explorerLabelsOf.js";
import { YamlLines } from "../source/YamlLines.js";
import { PartStyles } from "../styles/PartStyles.js";
import { AddEntryForm } from "./AddEntryForm.js";
import type { ConfigFileEditorProps } from "./ConfigFileEditorProps.js";
import { DeleteConfirmation } from "./DeleteConfirmation.js";
import { EditorHeader } from "./EditorHeader.js";
import type { EditorView } from "./EditorView.js";
import { MappingEntryRow } from "./MappingEntryRow.js";
import { SaveBar } from "./SaveBar.js";
import type { SaveState } from "./SaveState.js";
import { ValueEntryRow } from "./ValueEntryRow.js";

const NO_KEYS: ReadonlySet<string> = new Set();
const IDLE: SaveState = { kind: "idle" };

/**
 * One YAML file of the config directory as a form, one level of keys at a time: keys holding values are edited in
 * place, and keys holding keys open as the next level. Keys are added at the end of a level and deleted by checking
 * them, after a confirmation. Changes stay a draft until saved to the file; each file keeps its own draft while
 * another is shown.
 *
 * @returns The editor.
 */
export function ConfigFileEditor({
  session,
  path,
  isInUse,
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigFileEditorProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const root = useRef<HTMLElement>(null);
  const file: ConfigFileHandle = useConfigFile(session, path);
  const content: ConfigFileContent | undefined = file.state.kind === "loaded" ? file.state.content : undefined;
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
    setSave({ path: savedPath, state: { kind: "saving" } });
    try {
      const saved: ConfigFileContent = await session.editFile(content.path, content.revision, draft.edits);
      file.replace(saved);
      setSave({ path: savedPath, state: IDLE });
    } catch (error: unknown) {
      setSave({ path: savedPath, state: { kind: "failed", message: error instanceof Error ? error.message : String(error) } });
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
          <div className="hui-editor-body">{body()}</div>
          {draft === undefined ? null : (
            <SaveBar
              changeCount={draft.changeCount}
              save={saveState}
              onSave={() => void saveDraft()}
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
    const entries: readonly FileEntry[] = current.entriesAt(level) ?? [];
    const pathOf = (key: string): readonly string[] => [...level, key];
    return (
      <>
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
                  labels={labels}
                />
              ) : null,
            )}
          </div>
        ) : null}
        {entries.length === 0 ? <p className="hui-part-message">{labels.emptyMapping}</p> : null}
        <AddEntryForm
          isOpen={addingScope === scope}
          siblings={entries}
          onOpen={() => setAddingScope(scope)}
          onClose={() => setAddingScope(undefined)}
          onAdd={(entry: FileEntry) => update(current.withAdded(level, entry))}
          labels={labels}
        />
      </>
    );
  }
}
