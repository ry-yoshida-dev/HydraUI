import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { SaveFailureNoticeProps } from "./SaveFailureNoticeProps.js";

/**
 * Notice that changes could not be saved, offering to send them again or to drop them and read the file again.
 *
 * @returns The notice.
 */
export function SaveFailureNotice({ message, canRetry, onRetry, onDiscard, labels }: SaveFailureNoticeProps): ReactElement {
  return (
    <div className="hui-notice" data-tone="danger" role="alert">
      <span className="hui-notice-message">
        <Icon name="warning" />
        {labels.saveFailed(message)}
      </span>
      <span className="hui-notice-actions">
        <button type="button" className="hui-button" disabled={!canRetry} onClick={onRetry}>
          <Icon name="reload" />
          {labels.retrySave}
        </button>
        <button type="button" className="hui-button" onClick={onDiscard}>
          <Icon name="reset" />
          {labels.discardAndReload}
        </button>
      </span>
    </div>
  );
}
