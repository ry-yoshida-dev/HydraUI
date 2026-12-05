/**
 * Box on the screen in viewport pixels, such as an element's bounding rectangle or the place of a pane `fixed` beside it.
 */
export interface ScreenBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
