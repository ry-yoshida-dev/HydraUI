/**
 * How far a map is zoomed and where its content sits in the viewport.
 */
export interface MapView {
  /** Zoom factor; 1 draws the content at its own size. */
  readonly scale: number;
  /** Offset of the content's top-left corner from the viewport's, in viewport pixels. */
  readonly x: number;
  readonly y: number;
}
