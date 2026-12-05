import { finalValuesOf, type ConfigDocument, type FinalValues } from "@hydra-ui/core";
import { useMemo } from "react";

import type { FinalValuesOptions } from "./FinalValuesOptions.js";

/**
 * What became of each value of the file shown once the config was composed. They come from the config composed from
 * the saved file, so while a change waits to be saved, the config is composed again, or the file changed elsewhere,
 * none are given rather than ones that may be wrong; nor are they for a file the config does not load.
 *
 * @param options - The session's state and the file's.
 * @returns The final values, or undefined while they are not known.
 */
export function useFinalValues({
  snapshot,
  path,
  isSaving,
  hasUnsaved,
  isChangedElsewhere,
  isInUse,
}: FinalValuesOptions): FinalValues | undefined {
  const composed: ConfigDocument | undefined = snapshot.document;
  const isComposedFromShown: boolean =
    composed !== undefined && snapshot.composition.kind === "idle" && !isSaving && !hasUnsaved && !isChangedElsewhere && isInUse !== false;
  return useMemo(
    () => (isComposedFromShown && composed !== undefined && path !== undefined ? finalValuesOf(composed, path) : undefined),
    [isComposedFromShown, composed, path],
  );
}
