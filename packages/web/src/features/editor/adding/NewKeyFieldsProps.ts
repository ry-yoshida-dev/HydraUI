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
  /** Field the form tells is wrong, the key's name or its value; undefined while neither is. */
  readonly invalidField: "key" | "value" | undefined;
  /** Id of the text telling what is wrong, read with the field. */
  readonly problemId: string;
  readonly onChange: (change: Partial<NewKeyInput>) => void;
}
