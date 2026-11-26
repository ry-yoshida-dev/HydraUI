/**
 * Where a group stands between its default, the draft and the running application.
 */
export interface GroupState {
  /** Option of the draft; `null` when the group is left out. */
  readonly chosen: string | null;
  /** Option the application runs with. */
  readonly running: string | null;
  /** Whether the draft chooses the group's option instead of leaving it to the defaults list. */
  readonly isEdited: boolean;
  /** Whether applying would change the option. */
  readonly isPending: boolean;
}
