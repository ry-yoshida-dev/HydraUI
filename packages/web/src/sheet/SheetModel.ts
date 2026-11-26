import type { ConfigField, ConfigGroup, ConfigSelection, DocumentIndex, JsonValue } from "@hydra-ui/core";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";

/**
 * What every part of the sheet reads: lookups of the draft and of the running config, the edits, and the actions rows
 * take. Built once per render of the sheet, so rows can compare it by identity.
 */
export interface SheetModel {
  readonly index: DocumentIndex;
  readonly selection: ConfigSelection;
  /** Groups of the config the application runs with, by key. */
  readonly runningGroups: ReadonlyMap<string, ConfigGroup>;
  /** Fields of the config the application runs with, by path. */
  readonly runningFields: ReadonlyMap<string, ConfigField>;
  /** Paths of the fields whose value applying would change. */
  readonly pendingFields: ReadonlySet<string>;
  readonly onSelectGroup: (key: string, option: string | null) => void;
  readonly onResetGroup: (key: string) => void;
  readonly onCommit: (path: string, value: JsonValue) => void;
  readonly onResetValue: (path: string) => void;
  readonly onResetSection: (path: string) => void;
  /** Go to a value, group row or section, such as the one a reference reads. */
  readonly onJump: (key: string) => void;
  readonly labels: ConfigPanelLabels;
}
