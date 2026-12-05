import type { ConfigReference, FileDraft } from "@hydra-ui/core";

import type { CheckedEntry } from "./CheckedEntry.js";
import type { CheckedName } from "./CheckedName.js";

/**
 * A checked row as the dialog asking before deleting names it: a key by itself, a reference by the key its config is
 * placed at.
 *
 * @param entry - The checked row.
 * @param draft - Keys of the file as edited.
 * @returns The name.
 */
export function checkedNameOf(entry: CheckedEntry, draft: FileDraft): CheckedName {
  switch (entry.kind) {
    case "key":
      return { kind: "key", name: entry.key };
    case "reference":
      return {
        kind: "reference",
        name: draft.references.find((reference: ConfigReference) => reference.key === entry.key)?.name ?? entry.key,
      };
    default: {
      const unreachable: never = entry;
      throw new TypeError(`Unknown checked entry: ${JSON.stringify(unreachable)}`);
    }
  }
}
