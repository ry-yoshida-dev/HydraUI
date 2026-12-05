import { stepNumber, type JsonValue } from "@hydra-ui/core";

import type { EntryStep } from "./EntryStep.js";
import type { EntryTextReading } from "./EntryTextReading.js";
import { entryTextOf } from "./entryTextOf.js";

/**
 * The number an arrow key steps a numeric key's box to: from the number typed, else from the value. Infinite and
 * not-a-number floats, written as text, are not stepped, and nothing limits the range, since the file states none.
 *
 * @param reading - The text in the box, from {@link readEntryText}.
 * @param value - The key's value.
 * @param type - Type the key's value is kept as.
 * @param direction - 1 for up, -1 for down.
 * @param isLarge - Whether the step is ten times as large, as with Shift.
 * @returns The step, or undefined where there is no number to step from.
 */
export function entryStepOf(
  reading: EntryTextReading,
  value: JsonValue,
  type: "integer" | "float",
  direction: 1 | -1,
  isLarge: boolean,
): EntryStep | undefined {
  const from: number | undefined =
    reading.kind === "value" && typeof reading.value === "number" ? reading.value : typeof value === "number" ? value : undefined;
  if (from === undefined) {
    return undefined;
  }
  const next: number = stepNumber(from, direction, type, isLarge);
  return { type, value: next, text: entryTextOf(next, type) };
}
