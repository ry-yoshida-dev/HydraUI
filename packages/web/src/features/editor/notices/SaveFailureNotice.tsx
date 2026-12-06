import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { Notice } from "@/components/Notice.js";
import type { SaveFailureNoticeProps } from "./SaveFailureNoticeProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Notice that changes could not be saved, offering to send them again, which waits, disabled, for the server to be
 * connected, or to drop them and read the file again.
 *
 * @returns The notice.
 */
export function SaveFailureNotice({ message, canRetry, onRetry, onDiscard }: SaveFailureNoticeProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  return (
    <Notice
      tone="danger"
      message={labels.saveFailed(message)}
      actions={
        <>
          <button
            type="button"
            className="hui-button"
            // aria-disabled rather than disabled, so the button still shows its tooltip saying why.
            aria-disabled={canRetry ? undefined : true}
            aria-description={canRetry ? undefined : labels.retryNeedsConnection}
            data-tooltip={canRetry ? undefined : labels.retryNeedsConnection}
            onClick={canRetry ? onRetry : undefined}
          >
            <Icon name="reload" />
            {labels.retrySave}
          </button>
          <button type="button" className="hui-button" onClick={onDiscard}>
            <Icon name="reset" />
            {labels.discardAndReload}
          </button>
        </>
      }
    />
  );
}
