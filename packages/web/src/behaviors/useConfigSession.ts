import { ConfigSession, WebSocketConfigTransport } from "@hydra-ui/core";
import { useLayoutEffect, useState } from "react";

import type { UseConfigSessionOptions } from "./UseConfigSessionOptions.js";

/**
 * Session connected to a config server over WebSocket while the component is mounted.
 *
 * @param options - Server address.
 * @returns The session, the same for the component's lifetime.
 * @throws {@link RangeError} If the address is empty, from the transport.
 */
export function useConfigSession(options: UseConfigSessionOptions): ConfigSession {
  const [session] = useState(() => new ConfigSession(new WebSocketConfigTransport({ url: options.url })));
  // Opened before the first paint, so the page never shows the session as disconnected before it starts connecting.
  useLayoutEffect(() => {
    session.open();
    return () => session.close();
  }, [session]);
  return session;
}
