import type { JsonValue } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ListEntryInput}.
 */
export interface ListEntryInputProps {
  readonly id: string;
  /** Key of the list, naming its controls. */
  readonly entryKey: string;
  readonly items: readonly JsonValue[];
  readonly onChange: (items: readonly JsonValue[]) => void;
  readonly labels: ExplorerLabels;
}
