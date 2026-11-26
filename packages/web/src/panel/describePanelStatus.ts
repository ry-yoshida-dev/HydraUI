import { countSelectionDifferences, type SessionSnapshot } from "@hydra-ui/core";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";
import type { PanelStatus } from "./PanelStatus.js";

/**
 * Choose the most important thing to tell about the session: failures first, then notices, dropped edits, requests in
 * flight and finally whether every change is applied.
 *
 * @param snapshot - Session state.
 * @param notice - Short-lived message, such as the outcome of copying.
 * @param labels - Panel text.
 * @returns The status line.
 */
export function describePanelStatus(snapshot: SessionSnapshot, notice: PanelStatus | undefined, labels: ConfigPanelLabels): PanelStatus {
  if (snapshot.applied === undefined) {
    return { tone: "neutral", text: "", isBusy: false };
  }
  if (snapshot.application.kind === "failed") {
    return { tone: "error", text: snapshot.application.message, isBusy: false };
  }
  if (snapshot.composition.kind === "failed") {
    return { tone: "error", text: snapshot.composition.message, isBusy: false };
  }
  if (notice !== undefined) {
    return notice;
  }
  if (snapshot.application.kind === "pending") {
    return { tone: "neutral", text: labels.applying, isBusy: true };
  }
  if (snapshot.composition.kind === "pending") {
    return { tone: "neutral", text: labels.composing, isBusy: true };
  }
  const dropped: readonly string[] = [...(snapshot.draft?.droppedGroups ?? []), ...(snapshot.draft?.droppedValues ?? [])];
  if (dropped.length > 0) {
    return { tone: "warning", text: labels.dropped(dropped), isBusy: false };
  }
  if (snapshot.protocolError !== undefined) {
    return { tone: "error", text: labels.unreadableMessage(snapshot.protocolError), isBusy: false };
  }
  if (snapshot.hasPendingChanges) {
    return {
      tone: "neutral",
      text: labels.pendingChanges(countSelectionDifferences(snapshot.selection, snapshot.applied.selection)),
      isBusy: false,
    };
  }
  return { tone: "success", text: labels.upToDate, isBusy: false };
}
