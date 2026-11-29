import type { ConfigDocument, ConfigFile, SessionSnapshot } from "@hydra-ui/core";
import { useMemo, useState, type KeyboardEvent, type ReactElement } from "react";

import { ConfigFileEditor } from "@/features/editor/ConfigFileEditor.js";
import { ConfigFileTree } from "@/features/files/ConfigFileTree.js";
import { useSessionSnapshot } from "@/behaviors/useSessionSnapshot.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { RenderErrorBoundary } from "@/components/RenderErrorBoundary.js";
import { ConfigStructureMap } from "@/features/structure/ConfigStructureMap.js";
import { PartStyles } from "@/theme/PartStyles.js";
import type { ConfigExplorerProps } from "./ConfigExplorerProps.js";
import { ExplorerHeader } from "./ExplorerHeader.js";
import type { ExplorerView } from "./ExplorerView.js";

/**
 * The config of a session in one narrow column, to sit beside the view it configures: above, the configs loaded as a
 * map or every file of the config directory as a tree; below, the file picked in either, edited as a form and saved to
 * the file. The primary config is shown until another file is picked. ⌘F / Ctrl+F filters files and keys, and with auto
 * apply off, ⌘↵ / Ctrl+Enter gives the application the config composed from the saved files.
 *
 * @returns The explorer.
 */
export function ConfigExplorer({
  session,
  defaultView = "structure",
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigExplorerProps): ReactElement {
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const [view, setView] = useState<ExplorerView>(defaultView);
  const [pickedFile, setPickedFile] = useState<string | undefined>(undefined);
  const [isFiltering, setIsFiltering] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");
  const document: ConfigDocument | undefined = snapshot.draft ?? snapshot.applied;
  const selectedFile: string | undefined = pickedFile ?? document?.sources.file ?? undefined;
  const selected: ConfigFile | undefined = document?.files.find((file: ConfigFile) => file.path === selectedFile);
  const closeFilter = (): void => {
    setIsFiltering(false);
    setQuery("");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    const isCommand: boolean = event.metaKey || event.ctrlKey;
    if (isCommand && event.key.toLowerCase() === "f") {
      event.preventDefault();
      setIsFiltering(true);
    } else if (isCommand && event.key === "Enter" && snapshot.hasPendingChanges && snapshot.connection.kind === "open") {
      event.preventDefault();
      session.apply();
    }
  };

  return (
    <section className={["hui-part", "hui-explorer", className].filter(Boolean).join(" ")} style={style} onKeyDown={onKeyDown}>
      <PartStyles />
      <ExplorerHeader
        view={view}
        onViewChange={setView}
        connection={snapshot.connection}
        isAutoApply={snapshot.isLiveApply}
        onAutoApplyChange={(isAutoApply: boolean) => session.setLiveApply(isAutoApply)}
        isFiltering={isFiltering}
        query={query}
        onQueryChange={setQuery}
        onFilterOpen={() => setIsFiltering(true)}
        onFilterClose={closeFilter}
        labels={labels}
      />
      {document !== undefined && snapshot.connection.kind === "closed" ? (
        <p className="hui-notice" data-tone="danger" role="alert">
          {labels.disconnectedNotice(Math.ceil(snapshot.connection.retryInMilliseconds / 1000))}
        </p>
      ) : null}
      {document === undefined ? (
        <p className="hui-part-message" role="status">
          {waitingText(snapshot, labels)}
        </p>
      ) : (
        <RenderErrorBoundary fallback={labels.renderFailed} resetKey={document}>
          <div className={view === "structure" ? "hui-explorer-outline hui-explorer-map" : "hui-explorer-outline"}>
            {view === "structure" ? (
              <ConfigStructureMap
                sources={document.sources}
                dependencies={document.dependencies}
                selectedFile={selectedFile}
                onSelectFile={setPickedFile}
                filter={query}
                language={language}
                labels={labels}
              />
            ) : (
              <ConfigFileTree
                files={document.files}
                selectedFile={selectedFile}
                onSelectFile={setPickedFile}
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
            filter={query}
            language={language}
            labels={labels}
          />
        </RenderErrorBoundary>
      )}
    </section>
  );
}

function waitingText(snapshot: SessionSnapshot, labels: ExplorerLabels): string {
  switch (snapshot.connection.kind) {
    case "connecting":
      return labels.connecting;
    case "closed":
      return labels.disconnected;
    case "open":
      return labels.waitingForServer;
    default: {
      const unreachable: never = snapshot.connection;
      throw new TypeError(`Unknown connection state: ${JSON.stringify(unreachable)}`);
    }
  }
}
