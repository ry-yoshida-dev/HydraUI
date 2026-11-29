import type { DocPlacement } from "@hydra-ui/web";

const PLACEMENTS: readonly DocPlacement[] = ["inline", "beside", "page", "split"];

/**
 * Where the demo opens explanations, from the `docPlacement` query parameter, so each place can be tried.
 *
 * @param value - The parameter; null when the page has none.
 * @returns The placement, or undefined for the explorer's default.
 * @throws TypeError when the parameter names no placement.
 */
export function docPlacementOf(value: string | null): DocPlacement | undefined {
  if (value === null || value === "") {
    return undefined;
  }
  const placement: DocPlacement | undefined = PLACEMENTS.find((candidate: DocPlacement) => candidate === value);
  if (placement === undefined) {
    throw new TypeError(`docPlacement must be one of ${PLACEMENTS.join(", ")}, given: ${value}`);
  }
  return placement;
}
