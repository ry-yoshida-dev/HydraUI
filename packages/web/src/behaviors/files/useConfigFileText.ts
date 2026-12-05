import type { ConfigFileContent, ConfigSession } from "@hydra-ui/core";
import { useMemo } from "react";

import type { ReadProgress } from "@/domain/files/ReadProgress.js";
import { useConfigFile } from "./useConfigFile.js";

/**
 * Text of a config file read through a session, read again when the path changes or the connection comes back; the
 * text-only form of {@link useConfigFile}, for showing a file in `ConfigFileView`.
 *
 * @param session - Session connected to the config server.
 * @param path - File relative to the config directory; undefined reads nothing.
 * @returns The progress of the read.
 */
export function useConfigFileText(session: ConfigSession, path: string | undefined): ReadProgress<string> {
  const { state } = useConfigFile(session, path);
  return useMemo(() => textOf(state), [state]);
}

function textOf(state: ReadProgress<ConfigFileContent>): ReadProgress<string> {
  switch (state.kind) {
    case "idle":
    case "loading":
    case "failed":
      return state;
    case "loaded":
      return { kind: "loaded", value: state.value.text };
    default: {
      const unreachable: never = state;
      throw new TypeError(`Unknown file state: ${JSON.stringify(unreachable)}`);
    }
  }
}
