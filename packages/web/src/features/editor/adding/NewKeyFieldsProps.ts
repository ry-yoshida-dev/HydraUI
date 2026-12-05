import type { NewEntryType } from "@/domain/entries/NewEntryType.js";
import type { NewKeyInput } from "@/domain/entries/NewKeyInput.js";

/**
 * Props of {@link NewKeyFields}.
 */
export interface NewKeyFieldsProps {
  /** Prefix of the fields' ids. */
  readonly id: string;
  readonly input: NewKeyInput;
  /** Type the key would be added with. */
  readonly type: NewEntryType;
  /** Whether the form shows why the key cannot be added. */
  readonly isInvalid: boolean;
  readonly onChange: (change: Partial<NewKeyInput>) => void;
}
