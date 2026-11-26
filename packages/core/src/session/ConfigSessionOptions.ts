/**
 * Options of {@link ConfigSession}.
 */
export interface ConfigSessionOptions {
  /** Apply every edit as soon as it is made instead of waiting for {@link ConfigSession.apply}. Default false. */
  readonly isLiveApply?: boolean;
}
