/**
 * What the rows of a file look up in the config directory and the config as composed, see {@link useConfigLookups}.
 */
export interface ConfigLookups {
  /** File names without `.yaml` of each folder of the config directory. */
  readonly optionsByFolder: ReadonlyMap<string, readonly string[]>;
  /** Every file of the config directory. */
  readonly filePaths: ReadonlySet<string>;
  /** Keys at the top of the config as composed. */
  readonly topKeys: ReadonlySet<string>;
  /** Dotted path the file shown is merged at; undefined when the config does not load it. */
  readonly filePackage: string | undefined;
}
