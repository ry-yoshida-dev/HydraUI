import {
  diffDocuments,
  flattenSections,
  indexDocument,
  indexFields,
  parseOverride,
  placeLooseGroups,
  type CommandLineOverride,
  type ConfigDocument,
  type ConfigField,
  type ConfigGroup,
  type DocumentChange,
  type DocumentIndex,
  type FlatSection,
  type JsonValue,
  type SessionSnapshot,
} from "@hydra-ui/core";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { IconButton } from "../controls/IconButton.js";
import { SegmentedControl } from "../controls/SegmentedControl.js";
import { TooltipLayer } from "../controls/TooltipLayer.js";
import { useSessionSnapshot } from "../hooks/useSessionSnapshot.js";
import { useSheetFilter } from "../hooks/useSheetFilter.js";
import { Icon } from "../icons/Icon.js";
import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";
import { CONFIG_PANEL_LABELS, detectPanelLanguage, PANEL_LANGUAGE_NAMES, type PanelLanguage } from "../labels/PanelLanguage.js";
import { ConfigSheet } from "../sheet/ConfigSheet.js";
import type { RevealRequest } from "../sheet/RevealRequest.js";
import type { SheetModel } from "../sheet/SheetModel.js";
import { PanelStyles } from "../styles/PanelStyles.js";
import { ApplyBar } from "./ApplyBar.js";
import type { ConfigPanelProps } from "./ConfigPanelProps.js";
import { ConnectionIndicator } from "./ConnectionIndicator.js";
import { describePanelStatus } from "./describePanelStatus.js";
import { PanelErrorBoundary } from "./PanelErrorBoundary.js";
import type { PanelStatus } from "./PanelStatus.js";

const NOTICE_MILLISECONDS = 2500;
const IS_MAC: boolean = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const APPLY_SHORTCUT: string = IS_MAC ? "⌘↵" : "Ctrl+Enter";
const NO_CHANGES: readonly DocumentChange[] = [];
const NO_OVERRIDES: readonly CommandLineOverride[] = [];
const NO_SECTIONS: readonly FlatSection[] = [];
const NO_LOOSE_GROUPS: ReadonlyMap<string, readonly ConfigGroup[]> = new Map();

/**
 * Panel editing a Hydra config as one sheet: every section headed by its full path, config groups as drop-downs at the
 * head of the section their option fills, and every value on one line, beside a table of contents of the section tree
 * when there is room. The apply bar below tells what applying changes, with the command line reproducing it. It fills
 * the box it is given, so place it beside the view it configures.
 *
 * @returns The panel.
 */
export function ConfigPanel({ session, defaultLanguage, labels: labelOverrides, className, style }: ConfigPanelProps): ReactElement {
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const [language, setLanguage] = useState<PanelLanguage>(() => defaultLanguage ?? detectPanelLanguage());
  const labels: ConfigPanelLabels = useMemo(() => ({ ...CONFIG_PANEL_LABELS[language], ...labelOverrides }), [language, labelOverrides]);
  const root = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [reveal, setReveal] = useState<RevealRequest | undefined>(undefined);
  const [notice, setNotice] = useState<PanelStatus | undefined>(undefined);
  const filterState = useSheetFilter();
  const clearFilter: () => void = filterState.clear;

  useEffect(() => {
    if (notice === undefined) {
      return undefined;
    }
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => setNotice(undefined), NOTICE_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [notice]);

  const draft: ConfigDocument | undefined = snapshot.draft;
  const applied: ConfigDocument | undefined = snapshot.applied;
  const index: DocumentIndex | undefined = useMemo(() => (draft === undefined ? undefined : indexDocument(draft)), [draft]);
  const sections: readonly FlatSection[] = useMemo(() => (draft === undefined ? NO_SECTIONS : flattenSections(draft.root)), [draft]);
  const looseGroups: ReadonlyMap<string, readonly ConfigGroup[]> = useMemo(
    () => (draft === undefined || index === undefined ? NO_LOOSE_GROUPS : placeLooseGroups(draft.groups, index)),
    [draft, index],
  );
  const changes: readonly DocumentChange[] = useMemo(
    () => (draft === undefined || applied === undefined ? NO_CHANGES : diffDocuments(applied, draft)),
    [draft, applied],
  );
  const overrides: readonly CommandLineOverride[] = useMemo(() => {
    if (draft === undefined) {
      return NO_OVERRIDES;
    }
    const keys: ReadonlySet<string> = new Set(draft.groups.map((group: ConfigGroup) => group.path));
    return draft.overrides.map((text: string) => parseOverride(text, keys));
  }, [draft]);
  const runningGroups: ReadonlyMap<string, ConfigGroup> = useMemo(
    () => new Map((applied?.groups ?? []).map((group: ConfigGroup) => [group.path, group])),
    [applied],
  );
  const runningFields: ReadonlyMap<string, ConfigField> = useMemo(
    () => (applied === undefined ? new Map<string, ConfigField>() : indexFields(applied.root)),
    [applied],
  );
  const pendingFields: ReadonlySet<string> = useMemo(
    () => new Set(changes.filter((change: DocumentChange) => change.kind === "value").map((change: DocumentChange) => change.path)),
    [changes],
  );

  const jump = useCallback(
    (key: string) => {
      clearFilter();
      setReveal((previous: RevealRequest | undefined) => ({ key, serial: (previous?.serial ?? 0) + 1 }));
    },
    [clearFilter],
  );
  const model: SheetModel | undefined = useMemo(
    () =>
      index === undefined
        ? undefined
        : {
            index,
            selection: snapshot.selection,
            runningGroups,
            runningFields,
            pendingFields,
            onSelectGroup: (key: string, option: string | null) => session.selectGroup(key, option),
            onResetGroup: (key: string) => session.resetGroup(key),
            onCommit: (path: string, value: JsonValue) => session.setValue(path, value),
            onResetValue: (path: string) => session.resetValue(path),
            onResetSection: (path: string) => session.resetSection(path),
            onJump: jump,
            labels,
          },
    [index, snapshot.selection, runningGroups, runningFields, pendingFields, session, jump, labels],
  );

  const copyCommand = (): void => {
    const text: string = [labels.command, ...(draft?.overrides ?? [])].join(" ");
    navigator.clipboard.writeText(text).then(
      () => setNotice({ tone: "success", text: labels.copied, isBusy: false }),
      () => setNotice({ tone: "error", text: labels.copyFailed, isBusy: false }),
    );
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const isTyping: boolean =
      event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement;
    if (event.key === "/" && !isTyping) {
      event.preventDefault();
      searchInput.current?.focus();
      return;
    }
    if (event.key !== "Enter" || !(IS_MAC ? event.metaKey : event.ctrlKey)) {
      return;
    }
    event.preventDefault();
    // Commit the value being typed, then apply it with the other changes.
    if (document.activeElement instanceof HTMLInputElement) {
      document.activeElement.blur();
    }
    const current: SessionSnapshot = session.getSnapshot();
    if (current.connection.kind === "open" && current.hasPendingChanges && !current.isLiveApply) {
      session.apply();
    }
  };

  return (
    <div ref={root} className={className === undefined ? "hui-panel" : `hui-panel ${className}`} style={style} onKeyDown={onKeyDown}>
      <PanelStyles />
      <header className="hui-header">
        <span className="hui-logo">
          <Icon name="logo" />
        </span>
        <h2 className="hui-title">{labels.title}</h2>
        <ConnectionIndicator connection={snapshot.connection} labels={labels} />
        <span className="hui-grow" />
        <SegmentedControl
          label={labels.language}
          value={language}
          onChange={(next: string) => setLanguage(next === "ja" ? "ja" : "en")}
          options={(Object.keys(PANEL_LANGUAGE_NAMES) as PanelLanguage[]).map((option: PanelLanguage) => ({
            value: option,
            content: PANEL_LANGUAGE_NAMES[option],
            label: PANEL_LANGUAGE_NAMES[option],
            tooltip: labels.language,
          }))}
        />
        <IconButton
          icon="reset"
          label={labels.resetAll}
          isDisabled={
            draft === undefined || Object.keys(snapshot.selection.groups).length + Object.keys(snapshot.selection.values).length === 0
          }
          onClick={() => session.resetAll()}
        />
      </header>
      <div className="hui-body">
        {draft === undefined || applied === undefined || model === undefined ? (
          <div className="hui-placeholder">
            {snapshot.connection.kind === "closed" ? <Icon name="connection" /> : <span className="hui-spinner" aria-hidden="true" />}
            <span>{labels.waitingForServer}</span>
            {snapshot.connection.kind === "closed" && <span className="hui-placeholder-detail">{snapshot.connection.reason}</span>}
          </div>
        ) : (
          <PanelErrorBoundary fallback={labels.renderFailed} resetKey={draft}>
            <ConfigSheet
              draft={draft}
              sections={sections}
              looseGroups={looseGroups}
              changes={changes}
              model={model}
              filterState={filterState}
              searchInput={searchInput}
              reveal={reveal}
            />
          </PanelErrorBoundary>
        )}
      </div>
      <ApplyBar
        snapshot={snapshot}
        status={describePanelStatus(snapshot, notice, labels)}
        shortcut={APPLY_SHORTCUT}
        onApply={() => session.apply()}
        onDiscard={() => session.discardChanges()}
        onLiveApplyChange={(isLiveApply: boolean) => session.setLiveApply(isLiveApply)}
        onShowPending={() => filterState.setScope("pending")}
        overrides={overrides}
        onCopyCommand={copyCommand}
        labels={labels}
      />
      <TooltipLayer scope={root} />
    </div>
  );
}
