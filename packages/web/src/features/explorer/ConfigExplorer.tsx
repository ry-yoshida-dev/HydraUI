import type { ConfigDocument, ConfigFile, ProtocolProblem, SessionSnapshot } from "@hydra-ui/core";
import { useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import type { EditHistoryHandle } from "@/behaviors/history/EditHistoryHandle.js";
import type { HistoryProblem } from "@/domain/history/HistoryProblem.js";
import { useEditHistory } from "@/behaviors/history/useEditHistory.js";
import { Notice } from "@/components/Notice.js";
import { ConfigFileEditor } from "@/features/editor/ConfigFileEditor.js";
import { ConfigFileTree } from "@/features/files/ConfigFileTree.js";
import { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { RenderErrorBoundary } from "@/components/RenderErrorBoundary.js";
import { ConfigStructureMap } from "@/features/structure/ConfigStructureMap.js";
import { LabelsContext } from "@/state/LabelsContext.js";
import { PartStyles } from "@/theme/PartStyles.js";
import type { ConfigExplorerProps } from "./ConfigExplorerProps.js";
import { ExplorerHeader } from "./ExplorerHeader.js";
import type { ExplorerView } from "./ExplorerView.js";

/**
 * The config of a session in one narrow column, to sit beside the view it configures: above, the configs loaded as a
 * map or every file of the config directory as a tree; below, the file picked in either, edited as a form and saved to
 * the file as each change is made. The primary config is shown until another file is picked. ⌘F / Ctrl+F filters files
 * and keys. Saves of every file share one history: undo (⌘Z / Ctrl+Z) and redo (⇧⌘Z / Ctrl+Y) save the file again as
 * it was and show it; while text is being typed in a box, the keys undo the typing instead.
 *
 * @returns The explorer.
 */
export function ConfigExplorer({
  session,
  defaultView = "structure",
  docPlacement,
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigExplorerProps): ReactElement {
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const [view, setView] = useState<ExplorerView>(defaultView);
  const [pickedFile, setPickedFile] = useState<string | undefined>(undefined);
  // Files left by opening a reference, latest last, so the editor can go back through them; picking a file anew clears them.
  const [trail, setTrail] = useState<readonly string[]>([]);
  const [isFiltering, setIsFiltering] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");
  const [dismissedProblem, setDismissedProblem] = useState<ProtocolProblem | undefined>(undefined);
  const pickFile = (path: string): void => {
    setTrail([]);
    setPickedFile(path);
  };
  const history: EditHistoryHandle = useEditHistory(session, pickFile);
  const root = useRef<HTMLElement>(null);
  const configDocument: ConfigDocument | undefined = snapshot.document;
  const protocolProblem: ProtocolProblem | undefined = snapshot.protocolProblem === dismissedProblem ? undefined : snapshot.protocolProblem;
  const selectedFile: string | undefined = pickedFile ?? configDocument?.sources.file ?? undefined;
  const selected: ConfigFile | undefined = configDocument?.files.find((file: ConfigFile) => file.path === selectedFile);
  const openFile = (path: string): void => {
    if (selectedFile !== undefined && selectedFile !== path) {
      setTrail((previous: readonly string[]) => [...previous, selectedFile]);
    }
    setPickedFile(path);
  };
  const returnFile = (): void => {
    setPickedFile(trail.at(-1));
    setTrail((previous: readonly string[]) => previous.slice(0, -1));
  };
  const closeFilter = (): void => {
    setIsFiltering(false);
    setQuery("");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey) {
      return;
    }
    const key: string = shortcutKeyOf(event);
    if (key === "f") {
      event.preventDefault();
      setIsFiltering(true);
    } else if ((key === "z" || (key === "y" && event.ctrlKey)) && !isTypingText(event.target)) {
      event.preventDefault();
      if (key === "y" || event.shiftKey) {
        history.redo();
      } else {
        history.undo();
      }
    }
  };

  return (
    <LabelsContext value={labels}>
      <section ref={root} className={["hui-part", "hui-explorer", className].filter(Boolean).join(" ")} style={style} onKeyDown={onKeyDown}>
        <PartStyles />
        <ExplorerHeader
          view={view}
          onViewChange={setView}
          connection={snapshot.connection}
          isFiltering={isFiltering}
          query={query}
          onQueryChange={setQuery}
          onFilterOpen={() => setIsFiltering(true)}
          onFilterClose={closeFilter}
          undoSteps={history.undoSteps}
          redoSteps={history.redoSteps}
          onUndo={history.undo}
          onRedo={history.redo}
        />
        {history.problem === undefined ? null : (
          <Notice
            tone="warning"
            message={problemText(history.problem, labels)}
            onDismiss={history.dismissProblem}
            dismissLabel={labels.dismiss}
          />
        )}
        {protocolProblem === undefined ? null : (
          <Notice
            tone="warning"
            message={labels.protocolProblems[protocolProblem.kind](protocolProblem.message)}
            onDismiss={() => setDismissedProblem(protocolProblem)}
            dismissLabel={labels.dismiss}
          />
        )}
        {configDocument !== undefined && snapshot.connection.kind === "closed" ? (
          <Notice tone="danger" message={labels.disconnectedNotice(Math.ceil(snapshot.connection.retryInMilliseconds / 1000))} />
        ) : null}
        {configDocument === undefined ? (
          <p className="hui-part-message" role="status">
            {waitingText(snapshot, labels)}
          </p>
        ) : (
          <RenderErrorBoundary fallback={labels.renderFailed} resetKey={configDocument}>
            <div className={view === "structure" ? "hui-explorer-outline hui-explorer-map" : "hui-explorer-outline"}>
              {view === "structure" ? (
                <ConfigStructureMap
                  sources={configDocument.sources}
                  dependencies={configDocument.dependencies}
                  selectedFile={selectedFile}
                  onSelectFile={pickFile}
                  filter={query}
                  language={language}
                  labels={labels}
                />
              ) : (
                <ConfigFileTree
                  files={configDocument.files}
                  selectedFile={selectedFile}
                  onSelectFile={pickFile}
                  filter={query}
                  language={language}
                  labels={labels}
                />
              )}
            </div>
            <ConfigFileEditor
              className="hui-explorer-file"
              session={session}
              path={selectedFile}
              isInUse={selected?.isInUse}
              onOpenFile={openFile}
              openedFrom={trail.at(-1)}
              onReturn={returnFile}
              recorder={history.recorder}
              filter={query}
              docPlacement={docPlacement}
              docAnchor={root}
              language={language}
              labels={labels}
            />
          </RenderErrorBoundary>
        )}
      </section>
    </LabelsContext>
  );
}

function problemText(problem: HistoryProblem, labels: ExplorerLabels): string {
  switch (problem.kind) {
    case "changedElsewhere":
      return labels.historyChangedElsewhere(problem.path);
    case "cannotRestore":
      return problem.direction === "undo" ? labels.cannotUndo(problem.path, problem.keys) : labels.cannotRedo(problem.path, problem.keys);
    case "failed":
      return problem.direction === "undo" ? labels.undoFailed(problem.message) : labels.redoFailed(problem.message);
    default: {
      const unreachable: never = problem;
      throw new TypeError(`Unknown history problem: ${JSON.stringify(unreachable)}`);
    }
  }
}

// The letter of a shortcut; layouts that type other letters, such as Cyrillic, still name the key in its code.
function shortcutKeyOf(event: KeyboardEvent<HTMLElement>): string {
  const key: string = event.key.toLowerCase();
  if (/^[a-z]$/.test(key)) {
    return key;
  }
  return /^Key[A-Z]$/.test(event.code) ? event.code.slice(3).toLowerCase() : key;
}

// Text typed but not yet saved is undone by the box itself; a box showing the saved value, or an empty box adding a list
// item, leaves the keys to the panel.
function isTypingText(target: EventTarget): boolean {
  if (target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable)) {
    return true;
  }
  if (!(target instanceof HTMLInputElement) || !["text", "search", "number", ""].includes(target.type)) {
    return false;
  }
  if (target.closest(".hui-add-form") !== null) {
    return true;
  }
  if (target.classList.contains("hui-chip-input")) {
    return target.value !== "";
  }
  return !target.classList.contains("hui-entry-input") || target.dataset["hasTypedText"] === "true";
}

function waitingText(snapshot: SessionSnapshot, labels: ExplorerLabels): string {
  switch (snapshot.connection.kind) {
    case "connecting":
      return labels.connecting;
    case "closed":
      return labels.disconnected;
    case "open":
      return labels.waitingForServer;
    case "disconnected":
      return labels.connectionClosed;
    default: {
      const unreachable: never = snapshot.connection;
      throw new TypeError(`Unknown connection state: ${JSON.stringify(unreachable)}`);
    }
  }
}
