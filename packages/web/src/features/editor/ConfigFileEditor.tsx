import type { ConfigFileContent, FileDraft, FileEntry, JsonValue, SessionSnapshot, WritableEntryType } from "@hydra-ui/core";
import { useMemo, useRef, useState, type ReactElement } from "react";

import { TooltipLayer } from "@/components/TooltipLayer.js";
import type { AutoSave } from "@/behaviors/AutoSave.js";
import type { ConfigFileHandle } from "@/behaviors/ConfigFileHandle.js";
import { useConfigFile } from "@/behaviors/useConfigFile.js";
import type { OutsideChange } from "@/behaviors/OutsideChange.js";
import { useAutoSave } from "@/behaviors/useAutoSave.js";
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
import { SaveFailureNotice } from "./SaveFailureNotice.js";
import { ValueEntryRow } from "./ValueEntryRow.js";

const NO_KEYS: ReadonlySet<string> = new Set();

/**
 * One YAML file of the config directory as a form, one level of keys at a time: keys holding values are edited in
 * place, and keys holding keys open as the next level. Keys are added at the end of a level and deleted by checking
 * them, after a confirmation. Each change is saved to the file as soon as it is made; a failed save is reported with
 * ways to try again or drop the change. When the file is changed somewhere else, a notice offers the latest content,
 * listing the changed lines if changes are still waiting to be saved.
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
  const saving: AutoSave = useAutoSave(session, file);
  const [view, setView] = useState<EditorView>("form");
  const [levels, setLevels] = useState<ReadonlyMap<string, readonly string[]>>(new Map());
  const [checked, setChecked] = useState<{ readonly scope: string; readonly keys: ReadonlySet<string> }>({ scope: "", keys: NO_KEYS });
  const [addingScope, setAddingScope] = useState<string | undefined>(undefined);
  const [confirmingScope, setConfirmingScope] = useState<string | undefined>(undefined);

  const draft: FileDraft | undefined = saving.draft;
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
            checkedCount={view === "form" && draft !== undefined ? checkedKeys.size : undefined}
            onDelete={() => setConfirmingScope(scope)}
            labels={labels}
          />
          {outside === undefined || content === undefined ? null : (
            <OutsideChangeNotice
              change={outside}
              shownText={content.text}
              hasDraft={hasUnsaved}
              onLoad={loadLatest}
              labels={labels}
            />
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
          {draft === undefined ? null : (
            <DeleteConfirmation
              isOpen={confirmingScope === scope && checkedKeys.size > 0}
              keys={[...checkedKeys]}
              onConfirm={() => {
                const removed: readonly (readonly string[])[] = [...checkedKeys].map((key: string) => [...level, key]);
                saving.change((current: FileDraft) => current.without(removed));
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
                isChecked={checkedKeys.has(entry.key)}
                onCheck={(isChecked: boolean) => check(entry.key, isChecked)}
                onChange={(type: WritableEntryType, value: JsonValue) =>
                  saving.change((latest: FileDraft) => latest.withValue(pathOf(entry.key), type, value))
                }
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
          onAdd={(entry: FileEntry) => saving.change((latest: FileDraft) => latest.withAdded(level, entry))}
          labels={labels}
        />
      </>
    );
  }
}
