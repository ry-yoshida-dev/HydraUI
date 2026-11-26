import type { ReactElement } from "react";

import type { GroupSelectProps } from "./GroupSelectProps.js";
import type { GroupState } from "./GroupState.js";
import { readGroupState } from "./readGroupState.js";

// Option names are file names, so they are never empty.
const NONE: string = "";

/**
 * Drop-down of a config group's options, and a last entry leaving the group out of the defaults list. While another
 * option than the default is chosen, the default is marked among the options, and the drop-down is marked while the
 * choice differs from the default or from what the application runs with.
 *
 * @returns The drop-down.
 */
export function GroupSelect({ group, model }: GroupSelectProps): ReactElement {
  const { labels } = model;
  const state: GroupState = readGroupState(group, model.selection, model.runningGroups);
  const optionText = (option: string | null): string => {
    const name: string = option ?? labels.none;
    return state.isEdited && option === group.defaultSelected ? `${name} · ${labels.defaultOption}` : name;
  };
  return (
    <select
      className="hui-select hui-group-select"
      aria-label={group.path}
      data-edited={state.isEdited}
      data-pending={state.isPending}
      data-unused={state.chosen === null}
      data-tooltip={state.isPending ? labels.runningValue(state.running ?? labels.none) : undefined}
      value={state.chosen ?? NONE}
      onChange={(event) => model.onSelectGroup(group.path, event.target.value === NONE ? null : event.target.value)}
    >
      {group.options.map((option: string) => (
        <option key={option} value={option}>
          {optionText(option)}
        </option>
      ))}
      <option value={NONE}>{optionText(null)}</option>
    </select>
  );
}
