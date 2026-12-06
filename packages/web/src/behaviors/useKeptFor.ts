import { useState } from "react";

interface Kept<K, T> {
  readonly key: K;
  readonly value: T;
}

/**
 * A stateful object made once for a key, such as a session, and kept in state so that React never drops it; a new key
 * makes a new one. Unlike `useMemo`, the object is guaranteed to stay while the key does.
 *
 * @param key - What the object belongs to.
 * @param create - Makes the object for a key; may run more than once in development, so it must not start anything.
 * @returns The object for the key.
 */
export function useKeptFor<K, T>(key: K, create: (key: K) => T): T {
  const [kept, setKept] = useState<Kept<K, T>>(() => ({ key, value: create(key) }));
  if (Object.is(kept.key, key)) {
    return kept.value;
  }
  // Stored while rendering, as React allows for state derived from props; the render restarts with it at once.
  const next: Kept<K, T> = { key, value: create(key) };
  setKept(next);
  return next.value;
}
