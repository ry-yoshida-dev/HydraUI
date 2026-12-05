import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { IconName } from "@/components/icons/IconName.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { SaveProgress } from "@/state/SaveProgress.js";
import type { SaveStatusProps } from "./SaveStatusProps.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Small mark beside the file's name telling how saving its changes goes: turning while saving, a check once saved, a
 * warning when a save failed. Its place is kept while there is nothing to tell, so the header does not move, and each
 * change of it is read out.
 *
 * @returns The mark.
 */
export function SaveStatus({ progress }: SaveStatusProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const shown: { readonly icon: IconName; readonly text: string } | undefined = shownOf(progress, labels);
  return (
    <span className="hui-save-status" data-state={progress.kind} role="status" data-tooltip={shown?.text}>
      {shown === undefined ? null : (
        <>
          <Icon name={shown.icon} />
          <span className="hui-visually-hidden">{shown.text}</span>
        </>
      )}
    </span>
  );
}

function shownOf(progress: SaveProgress, labels: ExplorerLabels): { readonly icon: IconName; readonly text: string } | undefined {
  switch (progress.kind) {
    case "idle":
      return undefined;
    case "saving":
      return { icon: "saving", text: labels.saving };
    case "saved":
      return { icon: "check", text: labels.saved };
    case "failed":
      return { icon: "warning", text: labels.notSaved };
    default: {
      const unreachable: never = progress;
      throw new TypeError(`Unknown save progress: ${JSON.stringify(unreachable)}`);
    }
  }
}
