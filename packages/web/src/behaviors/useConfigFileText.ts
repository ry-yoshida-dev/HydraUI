import type { ConfigFileContent, ConfigSession } from "@hydra-ui/core";
import { useEffect, useState } from "react";

import type { FileText } from "../source/FileText.js";
import { useSessionSnapshot } from "./useSessionSnapshot.js";

interface FileTextOf {
  readonly path: string;
  readonly text: FileText;
}

const IDLE: FileText = { kind: "idle" };
const LOADING: FileText = { kind: "loading" };

/**
 * Text of a config file read through a session, read again when the path changes or the connection comes back.
 *
 * @param session - Session connected to the config server.
 * @param path - File relative to the config directory; undefined reads nothing.
 * @returns The progress of the read; the last text read stays while the same file is read again.
 */
export function useConfigFileText(session: ConfigSession, path: string | undefined): FileText {
  const isOpen: boolean = useSessionSnapshot(session).connection.kind === "open";
  const [read, setRead] = useState<FileTextOf | undefined>(undefined);
  useEffect(() => {
    if (path === undefined || !isOpen) {
      return undefined;
    }
    let isCurrent: boolean = true;
    session.readFile(path).then(
      (content: ConfigFileContent) => {
        if (isCurrent) {
          setRead({ path, text: { kind: "loaded", text: content.text } });
        }
      },
      (error: unknown) => {
        if (isCurrent) {
          setRead({ path, text: { kind: "failed", message: error instanceof Error ? error.message : String(error) } });
        }
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [session, path, isOpen]);
  if (path === undefined) {
    return IDLE;
  }
  return read?.path === path ? read.text : LOADING;
}
