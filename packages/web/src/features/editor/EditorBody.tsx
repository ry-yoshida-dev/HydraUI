import type { ConfigFileContent } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { ReadProgressView } from "@/components/ReadProgressView.js";
import { topicIdOf } from "@/domain/docs/topicIdOf.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { DocPage } from "@/features/docs/DocPage.js";
import { TopicDoc } from "@/features/docs/TopicDoc.js";
import { YamlLines } from "@/features/source/YamlLines.js";
import { useLabels } from "@/state/useLabels.js";
import type { EditorBodyProps } from "./EditorBodyProps.js";

/**
 * What the editor shows under its header: the file being read or why it could not be, its YAML where it is asked for
 * or where its top is not a mapping of keys, an explanation opened in place of the keys, or else the keys as a form.
 *
 * @returns The body's content.
 */
export function EditorBody({ file, draft, view, docs, docPlacement, backLabel, renderForm }: EditorBodyProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  return (
    <ReadProgressView progress={file} loadingText={labels.loadingFile} failedText={labels.readFailed} className="hui-part-message">
      {(loaded: ConfigFileContent) => {
        if (draft === undefined || view === "text") {
          return (
            <>
              <p className="hui-editor-note">{draft === undefined ? labels.notAMapping : labels.savedTextNote}</p>
              {loaded.text === "" ? (
                <p className="hui-part-message">{labels.emptyFile}</p>
              ) : (
                <YamlLines text={loaded.text} label={loaded.path} />
              )}
            </>
          );
        }
        if (docPlacement === "page" && docs.doc !== undefined && docs.topic !== undefined) {
          return (
            <DocPage topicKey={topicIdOf(docs.topic)} backLabel={backLabel} onBack={docs.close}>
              <TopicDoc doc={docs.doc} topic={docs.topic} hasHeading unmatched={docs.unmatched} />
            </DocPage>
          );
        }
        return renderForm(loaded, draft);
      }}
    </ReadProgressView>
  );
}
