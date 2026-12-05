import type { ConfigFileContent, ConfigSession } from "@hydra-ui/core";
import { useCallback, useEffect, useState } from "react";

import type { ReadProgress } from "@/domain/files/ReadProgress.js";
import type { ConfigFileHandle } from "./ConfigFileHandle.js";
import { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";

interface StateOf {
  readonly path: string;
  readonly state: ReadProgress<ConfigFileContent>;
}

const IDLE: ReadProgress<ConfigFileContent> = { kind: "idle" };
const LOADING: ReadProgress<ConfigFileContent> = { kind: "loading" };

/**
 * Text and keys of a config file read through a session, read again when the path changes, the connection comes back
 * or on request, and replaced whenever the session saves the file, whichever part saved it.
 *
 * @param session - Session connected to the config server.
 * @param path - File relative to the config directory; undefined reads nothing.
 * @returns The progress of the read, and ways to replace or reread the content.
 */
export function useConfigFile(session: ConfigSession, path: string | undefined): ConfigFileHandle {
  const isOpen: boolean = useSessionSnapshot(session).connection.kind === "open";
  const [read, setRead] = useState<StateOf | undefined>(undefined);
  const [readCount, setReadCount] = useState<number>(0);
  useEffect(() => {
    if (path === undefined || !isOpen) {
      return undefined;
    }
    let isCurrent: boolean = true;
    session.readFile(path).then(
      (content: ConfigFileContent) => {
        if (isCurrent) {
          setRead({ path, state: { kind: "loaded", value: content } });
        }
      },
      (error: unknown) => {
        if (isCurrent) {
          setRead({ path, state: { kind: "failed", message: error instanceof Error ? error.message : String(error) } });
        }
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [session, path, isOpen, readCount]);
  // A save can finish after another file was opened; its content must not take the place of that file's read.
  const replace = useCallback(
    (content: ConfigFileContent) =>
      setRead((previous: StateOf | undefined) =>
        previous?.path === content.path ? { path: content.path, state: { kind: "loaded", value: content } } : previous,
      ),
    [],
  );
  useEffect(() => session.subscribeFileSaves(replace), [session, replace]);
  const reload = useCallback(() => setReadCount((count: number) => count + 1), []);
  const state: ReadProgress<ConfigFileContent> = path === undefined ? IDLE : read?.path === path ? read.state : LOADING;
  return { state, replace, reload };
}
