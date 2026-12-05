import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * A ref always holding the value of the latest render, for listeners and callbacks set up once that must call the
 * newest version of a prop.
 *
 * @param value - The value.
 * @returns The ref.
 */
export function useLatest<T>(value: T): RefObject<T> {
  const latest = useRef<T>(value);
  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);
  return latest;
}
