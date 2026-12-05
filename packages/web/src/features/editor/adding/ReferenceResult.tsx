import type { ReactElement } from "react";

import type { ConfigFileHandle } from "@/behaviors/files/ConfigFileHandle.js";
import { useConfigFile } from "@/behaviors/files/useConfigFile.js";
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
      {body()}
      {isAtTop && destination.kind !== "key" ? <p className="hui-reference-result-note">{labels.referenceSameAtTop}</p> : null}
      {filePackage === undefined ? <p className="hui-reference-result-note">{labels.referenceFileNotLoaded}</p> : null}
    </section>
  );

  function body(): ReactElement {
    switch (file.state.kind) {
      case "idle":
      case "loading":
        return <p className="hui-reference-result-note">{labels.referenceResultLoading}</p>;
      case "failed":
        return (
          <p className="hui-reference-result-note" data-tone="danger">
            {labels.referenceResultFailed(file.state.message)}
          </p>
        );
      case "loaded": {
        const lines: readonly ReferenceResultLine[] = referenceResultOf({
          destination,
          incoming: file.state.value.entries ?? [],
          fileEntries,
          referencedKeys,
          filePackage,
          topKeys,
        });
        return (
          <pre className="hui-reference-result-lines">
            {lines.map((line: ReferenceResultLine, index: number) => (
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
        );
      }
      default: {
        const unreachable: never = file.state;
        throw new TypeError(`Unknown file state: ${JSON.stringify(unreachable)}`);
      }
    }
  }
}
