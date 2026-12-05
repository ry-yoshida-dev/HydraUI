import type { JsonValue } from "@hydra-ui/core";

/**
 * Props of {@link ListEntryInput}.
 */
export interface ListEntryInputProps {
  readonly id: string;
  /** Key of the list, naming its controls. */
  readonly entryKey: string;
  readonly items: readonly JsonValue[];
  readonly onChange: (items: readonly JsonValue[]) => void;
}
