import type { ConfigDocument, ConfigGroup, DocumentChange, FlatSection } from "@hydra-ui/core";
import type { RefObject } from "react";

import type { SheetFilterState } from "../hooks/SheetFilterState.js";
import type { RevealRequest } from "./RevealRequest.js";
import type { SheetModel } from "./SheetModel.js";

/**
 * Props of {@link ConfigSheet}.
 */
export interface ConfigSheetProps {
  readonly draft: ConfigDocument;
  /** Every section of the draft, in document order. */
  readonly sections: readonly FlatSection[];
  /** Groups without a section of their own, by the path of the section listing them. */
  readonly looseGroups: ReadonlyMap<string, readonly ConfigGroup[]>;
  /** Differences from the running config to the draft. */
  readonly changes: readonly DocumentChange[];
  readonly model: SheetModel;
  readonly filterState: SheetFilterState;
  /** Filter box, focused by the panel's shortcut. */
  readonly searchInput: RefObject<HTMLInputElement | null>;
  readonly reveal: RevealRequest | undefined;
}
