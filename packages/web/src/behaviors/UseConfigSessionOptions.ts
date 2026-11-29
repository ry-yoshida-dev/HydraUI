/**
 * Options of {@link useConfigSession}.
 */
export interface UseConfigSessionOptions {
  /** Address of the config server, such as `ws://localhost:8766`; read once, so remount with a new `key` to change it. */
  readonly url: string;
  /** Start in live mode, applying every edit at once. Default false. */
  readonly isLiveApply?: boolean;
}
