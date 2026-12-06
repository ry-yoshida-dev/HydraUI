/**
 * Options of {@link useConfigFile}.
 */
export interface ConfigFileOptions {
  /**
   * Whether content shown is kept when the connection comes back, instead of being read again and replaced by a newer
   * revision. Set it where changes are made on the content and `useOutsideChange` tells of a newer revision, as in an
   * editor; false unless given.
   */
  readonly shouldKeepOnReconnect?: boolean;
}
