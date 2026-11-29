import type { ConfigSession, SessionSnapshot } from "@hydra-ui/core";
import { useCallback, useSyncExternalStore } from "react";

/**
 * Current snapshot of a session, re-rendering on every change.
 *
 * @param session - Session to follow.
 * @returns The snapshot.
 */
export function useSessionSnapshot(session: ConfigSession): SessionSnapshot {
  const subscribe = useCallback((onChange: () => void) => session.subscribe(() => onChange()), [session]);
  const getSnapshot = useCallback(() => session.getSnapshot(), [session]);
  return useSyncExternalStore(subscribe, getSnapshot);
}
