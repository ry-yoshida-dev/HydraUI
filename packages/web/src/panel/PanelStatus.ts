/**
 * Line shown under the apply button.
 */
export interface PanelStatus {
  readonly tone: "neutral" | "success" | "warning" | "error";
  readonly text: string;
  /** Whether a request is in flight. */
  readonly isBusy: boolean;
}
