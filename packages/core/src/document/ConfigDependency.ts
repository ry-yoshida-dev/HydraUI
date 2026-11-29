/**
 * Interpolation in one loaded config that reads a value another loaded config wrote.
 */
export interface ConfigDependency {
  /** Config holding the interpolation, such as `tracker/bytetrack`. */
  readonly configPath: string;
  /** Config that wrote the value read, such as `detector/yolo`. */
  readonly targetConfigPath: string;
  /** Dotted path of the interpolated value in the composed config, such as `tracker.high_threshold`. */
  readonly key: string;
  /** Dotted path the interpolation reads, such as `detector.thresholds.score`. */
  readonly targetKey: string;
}
