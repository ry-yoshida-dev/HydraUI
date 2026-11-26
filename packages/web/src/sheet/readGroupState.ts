import type { ConfigGroup, ConfigSelection } from "@hydra-ui/core";

import type { GroupState } from "./GroupState.js";

/**
 * Read where a group stands. The edit is preferred over the draft's option, so the control follows the choice before
 * the server has composed the draft again.
 *
 * @param group - Group of the draft.
 * @param selection - Edits being made.
 * @param runningGroups - Groups of the config the application runs with, by key.
 * @returns The group's state.
 */
export function readGroupState(
  group: ConfigGroup,
  selection: ConfigSelection,
  runningGroups: ReadonlyMap<string, ConfigGroup>,
): GroupState {
  const isEdited: boolean = Object.hasOwn(selection.groups, group.path);
  const edited: string | null | undefined = selection.groups[group.path];
  const chosen: string | null = edited === undefined ? group.selected : edited;
  const running: string | null = runningGroups.get(group.path)?.selected ?? null;
  return { chosen, running, isEdited, isPending: chosen !== running };
}
