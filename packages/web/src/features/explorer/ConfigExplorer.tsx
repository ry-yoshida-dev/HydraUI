import type { ConfigDocument, ConfigFile, ProtocolProblem, SessionSnapshot } from "@hydra-ui/core";
import { useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import type { EditHistoryHandle } from "@/behaviors/history/EditHistoryHandle.js";
import { useEditHistory } from "@/behaviors/history/useEditHistory.js";
import { Notice } from "@/components/Notice.js";
import { PartRoot } from "@/components/PartRoot.js";
import { waitingTextOf } from "@/domain/connection/waitingTextOf.js";
import { historyProblemTextOf } from "@/domain/history/historyProblemTextOf.js";
import type { ExplorerShortcut } from "@/domain/keys/ExplorerShortcut.js";
import { explorerShortcutOf } from "@/domain/keys/explorerShortcutOf.js";
import type { ShortcutTarget } from "@/domain/keys/ShortcutTarget.js";
import { ConfigFileEditor } from "@/features/editor/ConfigFileEditor.js";
import { ConfigFileTree } from "@/features/files/ConfigFileTree.js";
import { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { RenderErrorBoundary } from "@/components/RenderErrorBoundary.js";
import { ConfigStructureMap } from "@/features/structure/ConfigStructureMap.js";
import type { ConfigExplorerProps } from "./ConfigExplorerProps.js";
import { ExplorerHeader } from "./ExplorerHeader.js";
import type { ExplorerView } from "./ExplorerView.js";

const TEXT_INPUT_TYPES: ReadonlySet<string> = new Set(["text", "search", "number", ""]);

/**
 * The config of a session in one narrow column: the map or the file tree above, and the file picked in either edited
 * below. ⌘F / Ctrl+F filters files and keys, or goes back to the filter box. Saves of every file share one history,
 * undone with ⌘Z / Ctrl+Z and redone with ⇧⌘Z / Ctrl+Y, except while text is being typed in a box, where the keys undo
 * the typing, and while a dialog such as the one asking before keys are deleted is open. A config the server could not
 * compose is told in a notice, the last one composed staying shown.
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
  const filterInput = useRef<HTMLInputElement>(null);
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
    const shortcut: ExplorerShortcut | undefined = explorerShortcutOf(event, shortcutTargetOf(event.target));
    if (shortcut === undefined) {
      return;
    }
    event.preventDefault();
    switch (shortcut) {
      case "filter":
        if (isFiltering) {
          filterInput.current?.focus();
          filterInput.current?.select();
        } else {
          setIsFiltering(true);
        }
        break;
      case "undo":
        history.undo();
        break;
      case "redo":
        history.redo();
        break;
      default: {
        const unreachable: never = shortcut;
        throw new TypeError(`Unknown shortcut: ${String(unreachable)}`);
      }
    }
  };

  return (
    <PartRoot
      root={root}
      partClassName="hui-explorer"
      className={className}
      style={style}
      labels={labels}
      resetKey={configDocument}
      onKeyDown={onKeyDown}
    >
      <ExplorerHeader
        view={view}
        onViewChange={setView}
        connection={snapshot.connection}
        isFiltering={isFiltering}
        query={query}
        onQueryChange={setQuery}
        filterInput={filterInput}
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
          message={historyProblemTextOf(history.problem, labels)}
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
      {snapshot.composition.kind === "failed" ? (
        <Notice tone="danger" message={labels.compositionFailed(snapshot.composition.message)} />
      ) : null}
      {configDocument === undefined ? (
        // A first config that could not be composed is told by the notice above rather than waited for.
        snapshot.composition.kind === "failed" ? null : (
          <p className="hui-part-message" role="status">
            {waitingTextOf(snapshot.connection, labels)}
          </p>
        )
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
    </PartRoot>
  );
}

// What the explorer's shortcuts need to know of the element a key is pressed in.
function shortcutTargetOf(target: EventTarget): ShortcutTarget {
  const isInModal: boolean = target instanceof Element && target.closest("dialog:modal") !== null;
  if (target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable)) {
    return { isTextField: true, keepsUndo: target.dataset["keepsUndo"], isInModal };
  }
  if (target instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(target.type)) {
    return { isTextField: true, keepsUndo: target.dataset["keepsUndo"], isInModal };
  }
  return { isTextField: false, keepsUndo: undefined, isInModal };
}
