import { ConfigSession, WebSocketConfigTransport } from "@hydra-ui/core";
import { useEffect, useState } from "react";

import type { UseConfigSessionOptions } from "./UseConfigSessionOptions.js";

/**
 * Session connected to a config server over WebSocket while the component is mounted.
 *
 * @param options - Server address and initial apply mode.
 * @returns The session, the same for the component's lifetime.
 */
export function useConfigSession(options: UseConfigSessionOptions): ConfigSession {
  const [session] = useState(
    () => new ConfigSession(new WebSocketConfigTransport({ url: options.url }), { isLiveApply: options.isLiveApply ?? false }),
  );
  useEffect(() => {
    session.open();
    return () => session.close();
  }, [session]);
  return session;
}
