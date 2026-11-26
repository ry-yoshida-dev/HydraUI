import type { ReactElement } from "react";

import { IconButton } from "../controls/IconButton.js";
import { Icon } from "../icons/Icon.js";
import { GroupSelect } from "./GroupSelect.js";
import type { GroupRowProps } from "./GroupRowProps.js";
import type { GroupState } from "./GroupState.js";
import { readGroupState } from "./readGroupState.js";
import { groupRevealKey } from "./RevealRequest.js";

/**
 * A config group without a section of its own, as one row keyed the way the command line names it: one left out of
 * the defaults list, or one whose option is merged somewhere its key does not tell.
 *
 * @returns The row.
 */
export function GroupRow({ group, model }: GroupRowProps): ReactElement {
  const { labels } = model;
  const state: GroupState = readGroupState(group, model.selection, model.runningGroups);
  return (
    <div
      className="hui-row hui-group-row"
      data-reveal={groupRevealKey(group.path)}
      data-edited={state.isEdited}
      data-pending={state.isPending}
    >
      <span
        className="hui-row-key"
        data-tooltip={state.chosen === null ? labels.notInUseDescription(group.path) : labels.mergedElsewhere(group.path)}
      >
        <Icon name="group" />
        <span className="hui-key-text">{group.path}</span>
      </span>
      <span className="hui-row-value">
        <GroupSelect group={group} model={model} />
        {state.isPending && <span className="hui-row-note">{labels.runningValue(state.running ?? labels.none)}</span>}
      </span>
      <span className="hui-row-actions">
        <IconButton
          icon="reset"
          isSmall
          label={labels.reset(group.path)}
          isDisabled={!state.isEdited}
          onClick={() => model.onResetGroup(group.path)}
        />
      </span>
    </div>
  );
}
