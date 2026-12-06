/**
 * The keys of a key press that shortcuts read; a keyboard event has them.
 */
export interface KeyPress {
  /** Text of the key, as typed in the keyboard layout in use. */
  readonly key: string;
  /** Physical key, such as `KeyZ`, whatever the layout types. */
  readonly code: string;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
}
