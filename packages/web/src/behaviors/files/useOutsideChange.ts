import type { ConfigFileContent, ConfigSession } from "@hydra-ui/core";
import { useEffect, useRef, useState } from "react";

import type { FileReadOutcome } from "@/domain/files/FileReadOutcome.js";
import type { FoundOutsideChange } from "@/domain/files/FoundOutsideChange.js";
import type { OutsideChange } from "@/domain/files/OutsideChange.js";
import { outsideChangeOf } from "@/domain/files/outsideChangeOf.js";
import { shownOutsideChangeOf } from "@/domain/files/shownOutsideChangeOf.js";
import { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";

/**
 * Whether a file shown was changed by another client or another program since its content was read. The file is read
 * again when the server reports a change, and when the connection comes back, since changes made meanwhile were not
 * reported; the content shown is left as it is so that unsaved edits survive. The file is told removed only when the
 * server refuses to read it; a read that gets no answer tells nothing.
 *
 * @param session - Session connected to the config server.
 * @param shown - Content shown; undefined while none is.
 * @returns The change, or undefined while the content shown is the latest.
 */
export function useOutsideChange(session: ConfigSession, shown: ConfigFileContent | undefined): OutsideChange | undefined {
  const isOpen: boolean = useSessionSnapshot(session).connection.kind === "open";
  const [found, setFound] = useState<FoundOutsideChange | undefined>(undefined);
  // Whether the connection was lost while content was shown, so that changes may have gone unreported.
  const hasMissedChanges = useRef<boolean>(false);
  const path: string | undefined = shown?.path;
  const revision: string | undefined = shown?.revision;
  useEffect(() => {
    if (path === undefined || revision === undefined) {
      return undefined;
    }
    if (!isOpen) {
      hasMissedChanges.current = true;
      return undefined;
    }
    let isCurrent: boolean = true;
    const check = (): void => {
      const tell = (outcome: FileReadOutcome): void => {
        if (isCurrent) {
          setFound({ path, revision, change: outsideChangeOf(revision, outcome) });
        }
      };
      session.readFile(path).then(
        (content: ConfigFileContent) => tell({ kind: "read", content }),
        (error: unknown) => tell({ kind: "failed", error }),
      );
    };
    if (hasMissedChanges.current) {
      hasMissedChanges.current = false;
      check();
    }
    const unsubscribe = session.subscribeFileChanges((paths: readonly string[]) => {
      if (paths.includes(path)) {
        check();
      }
    });
    return () => {
      isCurrent = false;
      unsubscribe();
    };
  }, [session, path, revision, isOpen]);
  return shownOutsideChangeOf(found, path === undefined || revision === undefined ? undefined : { path, revision });
}
