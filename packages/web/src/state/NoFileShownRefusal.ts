/**
 * Returned for a change made while no file is shown, as by a control left from a file that is no longer shown; the
 * change is not made.
 */
export class NoFileShownRefusal extends Error {
  override readonly name: string = "NoFileShownRefusal";

  constructor() {
    super("No file is shown, so the change cannot be made");
  }
}
