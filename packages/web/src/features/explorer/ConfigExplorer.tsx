import type { ConfigDocument, ConfigFile, SessionSnapshot } from "@hydra-ui/core";
import { useMemo, useState, type ReactElement } from "react";

import { SegmentedControl } from "../controls/SegmentedControl.js";
import { ConfigFileEditor } from "../editor/ConfigFileEditor.js";
import { ConfigFileTree } from "../files/ConfigFileTree.js";
import { useSessionSnapshot } from "../hooks/useSessionSnapshot.js";
import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import { explorerLabelsOf } from "../labels/explorerLabelsOf.js";
import { PanelErrorBoundary } from "../panel/PanelErrorBoundary.js";
import { ConfigStructureMap } from "../structure/ConfigStructureMap.js";
import { PartStyles } from "../styles/PartStyles.js";
import type { ConfigExplorerProps } from "./ConfigExplorerProps.js";
import type { ExplorerView } from "./ExplorerView.js";

/**
 * The config of a session in one narrow column, to sit beside the view it configures: above, the configs loaded as a
 * map or every file of the config directory as a tree; below, the file picked in either, edited as a form and saved to
 * the file. The primary config is shown until another file is picked.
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
  const document: ConfigDocument | undefined = snapshot.draft ?? snapshot.applied;
  const selectedFile: string | undefined = pickedFile ?? document?.sources.file ?? undefined;
  const selected: ConfigFile | undefined = document?.files.find((file: ConfigFile) => file.path === selectedFile);
  const viewOptions = useMemo(
    () => [
      { value: "structure", content: labels.structure, label: labels.structure, tooltip: labels.structureDescription },
      { value: "files", content: labels.files, label: labels.files, tooltip: labels.filesDescription },
    ],
    [labels],
  );

  return (
    <section className={["hui-part", "hui-explorer", className].filter(Boolean).join(" ")} style={style}>
      <PartStyles />
      <header className="hui-explorer-header">
        <SegmentedControl
          options={viewOptions}
          value={view}
          onChange={(value: string) => setView(value === "files" ? "files" : "structure")}
          label={labels.view}
        />
        {view === "files" ? (
          <span className="hui-legend">
            <span className="hui-legend-item">
              <span className="hui-usage" data-in-use="true" aria-hidden="true" />
              {labels.inUse}
            </span>
            <span className="hui-legend-item">
              <span className="hui-usage" data-in-use="false" aria-hidden="true" />
              {labels.unused}
            </span>
          </span>
        ) : null}
      </header>
      {document === undefined ? (
        <p className="hui-part-message" role="status">
          {waitingText(snapshot, labels)}
        </p>
      ) : (
        <PanelErrorBoundary fallback={labels.renderFailed} resetKey={document}>
          <div className={view === "structure" ? "hui-explorer-outline hui-explorer-map" : "hui-explorer-outline"}>
            {view === "structure" ? (
              <ConfigStructureMap
                sources={document.sources}
                dependencies={document.dependencies}
                selectedFile={selectedFile}
                onSelectFile={setPickedFile}
                language={language}
                labels={labels}
              />
            ) : (
              <ConfigFileTree
                files={document.files}
                selectedFile={selectedFile}
                onSelectFile={setPickedFile}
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
            language={language}
            labels={labels}
          />
        </PanelErrorBoundary>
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
