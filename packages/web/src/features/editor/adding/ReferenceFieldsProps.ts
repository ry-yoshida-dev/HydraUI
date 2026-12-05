import type { ReferenceDestination, ReferenceFolder } from "@hydra-ui/core";
import type { ReactNode } from "react";

import type { ReferenceChoice } from "@/domain/references/ReferenceChoice.js";
import type { ReferenceInput } from "@/domain/references/ReferenceInput.js";

/**
 * Props of {@link ReferenceFields}.
 */
export interface ReferenceFieldsProps {
  /** Prefix of the fields' ids. */
  readonly id: string;
  /** Folders a reference can be made to. */
  readonly folders: readonly ReferenceFolder[];
  readonly input: ReferenceInput;
  /** The reference the input gives, from `referenceChoiceOf`. */
  readonly choice: ReferenceChoice;
  /** Name of the file, shown in the choice of writing the reference into it. */
  readonly fileName: string;
  /** Change the folder, the key or where the config is written. */
  readonly onChange: (change: Partial<ReferenceInput>) => void;
  /** Choose another file of the folder. */
  readonly onChooseOption: (option: string) => void;
  /** The config the reference would give, for the file it names relative to the config directory. */
  readonly referenceResult: (path: string, destination: ReferenceDestination) => ReactNode;
}
