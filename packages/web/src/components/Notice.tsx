import type { ReactElement } from "react";

import { Icon } from "./icons/Icon.js";
import type { NoticeProps } from "./NoticeProps.js";

/**
 * Band across a part telling of something that went wrong or needs a look, read out as soon as it appears.
 *
 * @returns The notice.
 */
export function Notice({ tone, message, details, actions }: NoticeProps): ReactElement {
  return (
    <div className="hui-notice" data-tone={tone} role="alert">
      <span className="hui-notice-message">
        <Icon name="warning" />
        {message}
      </span>
      {details}
      {actions === undefined ? null : <span className="hui-notice-actions">{actions}</span>}
    </div>
  );
}
