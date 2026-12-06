const STEPS: Readonly<Record<string, 1 | -1>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * The segment a key moves the choice of a segmented control to: the arrow keys to the next or previous segment, going
 * round at the ends, Home and End to the first and last, passing over disabled segments.
 *
 * @param key - The key pressed.
 * @param disabled - Whether each segment is disabled, in order.
 * @param selectedIndex - Index of the chosen segment; -1 where none is, which moves from the first.
 * @returns Index of the segment to choose, or undefined where the key moves nothing.
 */
export function segmentIndexAfter(key: string, disabled: readonly boolean[], selectedIndex: number): number | undefined {
  const enabled: readonly number[] = disabled.flatMap((isDisabled: boolean, index: number) => (isDisabled ? [] : [index]));
  if (enabled.length === 0) {
    return undefined;
  }
  const step: 1 | -1 | undefined = STEPS[key];
  if (step !== undefined) {
    const at: number = enabled.indexOf(selectedIndex);
    return enabled[((at === -1 ? 0 : at) + step + enabled.length) % enabled.length];
  }
  if (key === "Home") {
    return enabled[0];
  }
  return key === "End" ? enabled.at(-1) : undefined;
}
