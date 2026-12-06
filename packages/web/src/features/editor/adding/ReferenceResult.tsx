import type { ConfigFileContent } from "@hydra-ui/core";
import type { ReactElement } from "react";

import type { ConfigFileHandle } from "@/behaviors/files/ConfigFileHandle.js";
import { useConfigFile } from "@/behaviors/files/useConfigFile.js";
import { ReadProgressView } from "@/components/ReadProgressView.js";
import type { ReferenceResultLine } from "@/domain/references/ReferenceResultLine.js";
import { referenceResultOf } from "@/domain/references/referenceResultOf.js";
import type { ReferenceResultProps } from "./ReferenceResultProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

const INDENT: string = "  ";

/**
 * The config a new reference would give, read from the file it names: the keys it writes marked, among the keys of
 * the file listing it, so that where each choice puts the config can be seen before adding it.
 *
 * @returns The lines, or why they cannot be shown yet.
 */
export function ReferenceResult({
  session,
  path,
  destination,
  fileEntries,
  referencedKeys,
  filePackage,
  topKeys,
}: ReferenceResultProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const file: ConfigFileHandle = useConfigFile(session, path);
  const isAtTop: boolean = filePackage === "";
  return (
    <section className="hui-reference-result" aria-label={labels.referenceResult}>
      <h3 className="hui-reference-result-title">{labels.referenceResult}</h3>
      <ReadProgressView
        progress={file.state}
        loadingText={labels.referenceResultLoading}
        failedText={labels.referenceResultFailed}
        className="hui-reference-result-note"
      >
        {(content: ConfigFileContent) => (
          <pre className="hui-reference-result-lines">
            {referenceResultOf({
              destination,
              incoming: content.entries ?? [],
              fileEntries,
              referencedKeys,
              filePackage,
              topKeys,
            }).map((line: ReferenceResultLine, index: number) => (
              // Lines have no identity of their own; the list is rebuilt whole on every change.
              <span key={index} className="hui-reference-result-line" data-new={line.kind === "key" && line.isNew ? "true" : undefined}>
                {INDENT.repeat(line.depth)}
                {line.kind === "more" ? (
                  "…"
                ) : (
                  <>
                    <span className="hui-reference-result-key">{line.key}</span>:{line.value === undefined ? "" : ` ${line.value}`}
                    {line.clash === undefined ? null : (
                      <span className="hui-reference-result-clash">{labels.referenceClashes[line.clash]}</span>
                    )}
                  </>
                )}
                {"\n"}
              </span>
            ))}
          </pre>
        )}
      </ReadProgressView>
      {isAtTop && destination.kind !== "key" ? <p className="hui-reference-result-note">{labels.referenceSameAtTop}</p> : null}
      {filePackage === undefined ? <p className="hui-reference-result-note">{labels.referenceFileNotLoaded}</p> : null}
    </section>
  );
}
