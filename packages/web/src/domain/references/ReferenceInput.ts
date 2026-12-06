import type { DestinationKind } from "./DestinationKind.js";

/**
 * What has been chosen and typed in the form adding a reference; undefined where nothing was, so the first folder and
 * file are taken, and the key follows the folder.
 */
export interface ReferenceInput {
  readonly chosenFolder: string | undefined;
  readonly chosenOption: string | undefined;
  readonly typedKey: string | undefined;
  readonly destinationKind: DestinationKind;
}
