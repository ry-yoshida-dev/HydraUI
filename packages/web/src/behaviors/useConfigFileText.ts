import type { ConfigSession } from "@hydra-ui/core";
import { useMemo } from "react";

import type { FileText } from "@/domain/files/FileText.js";
import type { ConfigFileState } from "./ConfigFileState.js";
import { useConfigFile } from "./useConfigFile.js";

/**
 * Text of a config file read through a session, read again when the path changes or the connection comes back; the
 * text-only form of {@link useConfigFile}, for showing a file in `ConfigFileView`.
 *
 * @param session - Session connected to the config server.
 * @param path - File relative to the config directory; undefined reads nothing.
 * @returns The progress of the read.
 */
export function useConfigFileText(session: ConfigSession, path: string | undefined): FileText {
  const { state } = useConfigFile(session, path);
  return useMemo(() => textOf(state), [state]);
}

function textOf(state: ConfigFileState): FileText {
  switch (state.kind) {
    case "idle":
    case "loading":
    case "failed":
      return state;
    case "loaded":
      return { kind: "loaded", text: state.content.text };
    default: {
      const unreachable: never = state;
      throw new TypeError(`Unknown file state: ${JSON.stringify(unreachable)}`);
    }
  }
}
