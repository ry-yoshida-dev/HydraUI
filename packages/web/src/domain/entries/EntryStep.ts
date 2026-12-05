/**
 * A number stepped to with the arrow keys, with the type it is kept as and the text its box shows.
 */
export interface EntryStep {
  readonly type: "integer" | "float";
  readonly value: number;
  readonly text: string;
}
