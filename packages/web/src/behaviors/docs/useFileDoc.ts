import { parseFileDoc, unmatchedDocSections, type DocSection, type FileDoc } from "@hydra-ui/core";
import { useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type RefObject } from "react";

import type { DocPlacement } from "@/domain/docs/DocPlacement.js";
import { FILE_TOPIC, type DocTopic } from "@/domain/docs/DocTopic.js";
import { isSameTopic } from "@/domain/docs/isSameTopic.js";
import { topicIdOf } from "@/domain/docs/topicIdOf.js";
import type { FileDocHandle } from "./FileDocHandle.js";

/**
 * Which explanation of a file is shown, wherever the placement puts it. The split pane explains the file until a key is
 * chosen or focused; the other places show nothing until a button opens a topic. Closing an explanation shown beside
 * the panel or in place of the keys gives the focus back to the button carrying `data-doc-topic` that opened it.
 *
 * @param path - File shown; undefined while none is.
 * @param docText - The file's Markdown explanation from the server; null when there is none.
 * @param keys - Keys the explanation can name, from {@link docKeysOf}; its parts naming none are pointed out with the file's.
 * @param placement - Where explanations open.
 * @param isShown - Whether explanations can be shown now, as in the form rather than the YAML.
 * @param root - Element holding the buttons that open explanations.
 * @returns The explanation shown and ways to change it.
 */
export function useFileDoc(
  path: string | undefined,
  docText: string | null,
  keys: ReadonlySet<string>,
  placement: DocPlacement,
  isShown: boolean,
  root: RefObject<HTMLElement | null>,
): FileDocHandle {
  const [shown, setShown] = useState<{ readonly path: string; readonly topic: DocTopic } | undefined>(undefined);
  const [isSplitCollapsed, setSplitCollapsed] = useState<boolean>(false);
  const returnTo = useRef<string | undefined>(undefined);
  const doc: FileDoc | undefined = useMemo(() => (docText === null ? undefined : parseFileDoc(docText)), [docText]);
  const unmatched: readonly DocSection[] = useMemo(() => (doc === undefined ? [] : unmatchedDocSections(doc, keys)), [doc, keys]);
  const topic: DocTopic | undefined =
    doc === undefined || !isShown ? undefined : shown?.path === path ? shown?.topic : placement === "split" ? FILE_TOPIC : undefined;

  // The button may only be back once the explanation that took its place is gone.
  useEffect(() => {
    const id: string | undefined = returnTo.current;
    if (id === undefined) {
      return;
    }
    returnTo.current = undefined;
    root.current?.querySelector<HTMLElement>(`[data-doc-topic="${CSS.escape(id)}"]`)?.focus();
  });

  const hasDoc = useCallback(
    (candidate: DocTopic): boolean =>
      doc !== undefined && (candidate.kind === "file" ? doc.overview !== null || unmatched.length > 0 : doc.sections.has(candidate.key)),
    [doc, unmatched],
  );
  const close = (): void => {
    if (topic !== undefined && (placement === "beside" || placement === "page")) {
      returnTo.current = topicIdOf(topic);
    }
    setShown(undefined);
  };
  const show = (next: DocTopic): void => {
    if (path === undefined) {
      return;
    }
    if (placement === "split") {
      setShown({ path, topic: next });
      setSplitCollapsed(false);
    } else if (isSameTopic(topic, next)) {
      close();
    } else {
      setShown({ path, topic: next });
    }
  };
  const followFocus = (event: FocusEvent<HTMLElement>): void => {
    const key: string | undefined =
      event.target instanceof Element ? event.target.closest<HTMLElement>("[data-doc-key]")?.dataset["docKey"] : undefined;
    if (placement === "split" && key !== undefined && hasDoc({ kind: "key", key }) && path !== undefined) {
      setShown({ path, topic: { kind: "key", key } });
    }
  };
  return { doc, unmatched, topic, hasDoc, show, close, followFocus, isSplitCollapsed, setSplitCollapsed };
}
