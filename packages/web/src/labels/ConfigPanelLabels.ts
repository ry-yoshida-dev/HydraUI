import type { ValueParseFailure, ValueType } from "@hydra-ui/core";

import type { SheetScope } from "../sheet/SheetScope.js";

/**
 * Text of the config panel; replace entries to translate it.
 */
export interface ConfigPanelLabels {
  readonly title: string;
  readonly language: string;

  readonly connecting: string;
  readonly connected: string;
  readonly disconnected: (retryInSeconds: number) => string;
  readonly waitingForServer: string;
  readonly renderFailed: string;
  readonly resetAll: string;

  readonly apply: string;
  readonly discard: string;
  readonly discardDescription: string;
  readonly live: string;
  readonly liveDescription: string;
  readonly composing: string;
  readonly applying: string;
  readonly pendingChanges: (count: number) => string;
  readonly showPending: string;
  readonly upToDate: string;
  readonly dropped: (paths: readonly string[]) => string;
  readonly unreadableMessage: (message: string) => string;

  readonly filter: string;
  readonly filterShortcut: string;
  readonly scope: string;
  readonly scopes: Readonly<Record<SheetScope, string>>;
  readonly scopeDescriptions: Readonly<Record<SheetScope, string>>;
  readonly emptyScopes: Readonly<Record<Exclude<SheetScope, "all">, string>>;
  readonly noMatch: (query: string) => string;
  readonly emptyConfig: string;
  readonly clearFilter: string;

  readonly sections: string;
  readonly topLevel: string;
  readonly goToSection: (path: string) => string;
  readonly editedCount: (count: number) => string;
  readonly resetSection: (path: string) => string;
  readonly target: (target: string) => string;
  readonly partial: string;
  readonly partialDescription: string;

  readonly none: string;
  readonly defaultOption: string;
  readonly groupDescription: (group: string) => string;
  readonly notInUseDescription: (group: string) => string;
  readonly mergedElsewhere: (group: string) => string;
  readonly reset: (path: string) => string;

  readonly typeNames: Readonly<Record<ValueType, string>>;
  readonly missing: string;
  readonly missingDescription: string;
  readonly stepHint: string;
  readonly invalidValue: Readonly<Record<ValueParseFailure, string>>;
  readonly override: (path: string) => string;
  readonly interpolated: (expression: string) => string;
  readonly referenceTo: (path: string) => string;
  readonly unresolvedReference: (path: string) => string;
  readonly resolver: (name: string) => string;
  readonly usedBy: (count: number) => string;
  readonly runningValue: (value: string) => string;
  readonly notRunning: string;
  readonly jumpTo: (path: string) => string;

  readonly commandLineDescription: string;
  readonly command: string;
  readonly copyCommand: string;
  readonly copied: string;
  readonly copyFailed: string;
  readonly overrideOperations: Readonly<Record<"set" | "add" | "forceAdd" | "delete", string>>;
}
