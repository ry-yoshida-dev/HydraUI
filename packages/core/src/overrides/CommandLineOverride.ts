/**
 * One command line override in Hydra's grammar, such as `+experiment=night_traffic` or `~tracker`.
 */
export interface CommandLineOverride {
  readonly text: string;
  /** `set` changes what the defaults list has, `add` (`+`) adds what it lacks, `delete` (`~`) removes it. */
  readonly operation: "set" | "add" | "forceAdd" | "delete";
  /** Group key or dotted value path. */
  readonly key: string;
  /** Text after `=`; undefined for a deletion without a value. */
  readonly value: string | undefined;
  readonly target: "group" | "value";
}
