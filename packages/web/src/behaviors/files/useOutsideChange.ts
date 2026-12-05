import type { ConfigFileContent, ConfigSession } from "@hydra-ui/core";
import { useEffect, useState } from "react";

import type { OutsideChange } from "@/domain/files/OutsideChange.js";

interface ChangeOf {
  readonly key: string;
  readonly change: OutsideChange;
}

/**
 * Whether a file shown was changed by another client or another program since its content was read. The file is read
 * again when the server reports a change, and the content shown is left as it is so that unsaved edits survive.
 *
 * @param session - Session connected to the config server.
 * @param shown - Content shown; undefined while none is.
 * @returns The change, or undefined while the content shown is the latest.
 */
export function useOutsideChange(session: ConfigSession, shown: ConfigFileContent | undefined): OutsideChange | undefined {
  const [found, setFound] = useState<ChangeOf | undefined>(undefined);
  const key: string = shown === undefined ? "" : `${shown.path}\n${shown.revision}`;
  const path: string | undefined = shown?.path;
  const revision: string | undefined = shown?.revision;
  useEffect(() => {
    if (path === undefined || revision === undefined) {
      return undefined;
    }
    let isCurrent: boolean = true;
    const unsubscribe = session.subscribeFileChanges((paths: readonly string[]) => {
      if (!paths.includes(path)) {
        return;
      }
      session.readFile(path).then(
        (latest: ConfigFileContent) => {
          if (isCurrent && latest.revision !== revision) {
            setFound({ key: `${path}\n${revision}`, change: { kind: "changed", content: latest } });
          }
        },
        () => {
          if (isCurrent) {
            setFound({ key: `${path}\n${revision}`, change: { kind: "removed" } });
          }
        },
      );
    });
    return () => {
      isCurrent = false;
      unsubscribe();
    };
  }, [session, path, revision]);
  return found?.key === key ? found.change : undefined;
}
