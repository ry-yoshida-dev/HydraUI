import { useCallback, useState } from "react";

import { isSameLevel } from "@/domain/levels/isSameLevel.js";
import type { LevelAddress } from "@/domain/levels/LevelAddress.js";

interface Stored<T> {
  readonly address: LevelAddress;
  readonly value: T;
}

/**
 * State belonging to the level shown, such as whether its add form is open: back to its initial value whenever another
 * level or file is shown, and again when the level is shown anew.
 *
 * @param address - The level shown.
 * @param initial - Value of a level just shown.
 * @returns The value for the level, and a function setting it for the level, the same while the address is.
 */
export function useLevelState<T>(address: LevelAddress, initial: T): readonly [T, (value: T) => void] {
  const [stored, setStored] = useState<Stored<T>>({ address, value: initial });
  const value: T = isSameLevel(stored.address, address) ? stored.value : initial;
  const set = useCallback((next: T): void => setStored({ address, value: next }), [address]);
  return [value, set];
}
