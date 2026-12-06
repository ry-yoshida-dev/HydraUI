import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { TypeChoice } from "./TypeChoice.js";
import type { TypeChoiceItem } from "./TypeChoiceItem.js";
import { typePreviewOf } from "./typePreviewOf.js";

/**
 * A type of the menu changing a value's type, in words: the current type marked, a type the value can become with the
 * value it would hold, and a type it cannot become, disabled, saying why.
 *
 * @param choice - The type.
 * @param labels - Text of the part.
 * @returns The item.
 */
export function typeChoiceItemOf(choice: TypeChoice, labels: ExplorerLabels): TypeChoiceItem {
  const text: string = labels.entryTypeNames[choice.type];
  switch (choice.kind) {
    case "current":
      return { value: choice.type, text, detail: labels.currentType, isCurrent: true };
    case "available":
      return { value: choice.type, text, detail: typePreviewOf(choice.value, choice.type, labels.emptyString) };
    case "unavailable":
      return { value: choice.type, text, detail: labels.cannotConvert[choice.type], isDisabled: true };
    default: {
      const unreachable: never = choice;
      throw new TypeError(`Unknown type choice: ${JSON.stringify(unreachable)}`);
    }
  }
}
