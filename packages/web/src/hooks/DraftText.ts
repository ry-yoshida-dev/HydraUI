/**
 * Text being typed into a field, see {@link useDraftText}.
 */
export interface DraftText {
  readonly text: string;
  readonly setText: (text: string) => void;
  /** Show the committed text again. */
  readonly revert: () => void;
}
