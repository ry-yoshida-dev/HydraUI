import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { EntryTypeCell } from "./EntryTypeCell.js";

/**
 * Why a key's value has no type that can be changed.
 *
 * @param cell - What the type column shows, other than a type.
 * @param labels - Text of the part.
 * @returns The reason.
 */
export function noTypeReasonOf(cell: Exclude<EntryTypeCell, { readonly kind: "typed" }>, labels: ExplorerLabels): string {
  switch (cell.kind) {
    case "interpolation":
      return labels.interpolationHasNoType;
    case "missing":
      return labels.missingHasNoType;
    case "other":
      return labels.notEditable;
    default: {
      const unreachable: never = cell;
      throw new TypeError(`Unknown type cell: ${JSON.stringify(unreachable)}`);
    }
  }
}
