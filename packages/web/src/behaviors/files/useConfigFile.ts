import type { ConfigFileContent, ConfigSession } from "@hydra-ui/core";
import { useCallback, useEffect, useRef, useState } from "react";

import { answeredReadOf } from "@/domain/files/answeredReadOf.js";
import type { FileRead } from "@/domain/files/FileRead.js";
import type { ReadProgress } from "@/domain/files/ReadProgress.js";
import { replacedReadOf } from "@/domain/files/replacedReadOf.js";
import { useLatest } from "@/behaviors/useLatest.js";
import { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";
import type { ConfigFileHandle } from "./ConfigFileHandle.js";
import type { ConfigFileOptions } from "./ConfigFileOptions.js";

const IDLE: ReadProgress<ConfigFileContent> = { kind: "idle" };
const LOADING: ReadProgress<ConfigFileContent> = { kind: "loading" };

/**
 * Text and keys of a config file read through a session, read again when the path changes, the connection comes back
 * or on request, and replaced whenever the session saves the file, whichever part saved it. With
 * `shouldKeepOnReconnect`, content shown is not read again when the connection comes back, so that a newer revision
 * is told by `useOutsideChange` instead of silently replacing the content changes are made on.
 *
 * @param session - Session connected to the config server.
 * @param path - File relative to the config directory; undefined reads nothing.
 * @param options - How the content is read again.
 * @returns The progress of the read, and ways to replace or reread the content.
 */
export function useConfigFile(session: ConfigSession, path: string | undefined, options: ConfigFileOptions = {}): ConfigFileHandle {
  const shouldKeepOnReconnect: boolean = options.shouldKeepOnReconnect ?? false;
  const isOpen: boolean = useSessionSnapshot(session).connection.kind === "open";
  const [read, setRead] = useState<FileRead | undefined>(undefined);
  const [readCount, setReadCount] = useState<number>(0);
  const shown = useLatest<FileRead | undefined>(read);
  const readCountDone = useRef<number>(0);
  useEffect(() => {
    if (path === undefined || !isOpen) {
      return undefined;
    }
    // A reload asked for replaces the content shown; a read on the connection coming back may keep it.
    const isReload: boolean = readCount !== readCountDone.current;
    readCountDone.current = readCount;
    const shouldKeepShown: boolean = shouldKeepOnReconnect && !isReload;
    if (shouldKeepShown && shown.current?.path === path && shown.current.state.kind === "loaded") {
      return undefined;
    }
    let isCurrent: boolean = true;
    const answer = (state: ReadProgress<ConfigFileContent>): void =>
      setRead((previous: FileRead | undefined) => answeredReadOf(previous, { path, state, isCurrent, shouldKeepShown }));
    session.readFile(path).then(
      (content: ConfigFileContent) => answer({ kind: "loaded", value: content }),
      (error: unknown) => answer({ kind: "failed", message: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      isCurrent = false;
    };
  }, [session, path, isOpen, readCount, shouldKeepOnReconnect, shown]);
  // A save can finish after another file was opened; its content must not take the place of that file's read.
  const replace = useCallback(
    (content: ConfigFileContent) => setRead((previous: FileRead | undefined) => replacedReadOf(previous, content)),
    [],
  );
  useEffect(() => session.subscribeFileSaves(replace), [session, replace]);
  const reload = useCallback(() => setReadCount((count: number) => count + 1), []);
  const state: ReadProgress<ConfigFileContent> = path === undefined ? IDLE : read?.path === path ? read.state : LOADING;
  return { state, replace, reload };
}
