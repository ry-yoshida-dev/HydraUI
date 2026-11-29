import type { NewKeyProblem, WritableEntryType } from "@hydra-ui/core";

/**
 * Text of the config explorer and its parts; replace entries to translate it.
 */
export interface ExplorerLabels {
  readonly view: string;
  readonly structure: string;
  readonly structureDescription: string;
  readonly files: string;
  readonly filesDescription: string;

  readonly inUse: string;
  readonly unused: string;
  readonly notAFile: string;
  readonly notAFileDescription: string;

  readonly structureMap: string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly zoomLevel: string;
  readonly fitMap: string;
  /** Switch drawing the values one config reads from another as arrows. */
  readonly dependencies: string;
  readonly dependenciesDescription: string;
  readonly fileTree: string;
  readonly expand: (name: string) => string;
  readonly collapse: (name: string) => string;
  readonly noFiles: string;

  readonly fileText: string;
  readonly noFileChosen: string;
  readonly loadingFile: string;
  readonly readFailed: (message: string) => string;
  readonly emptyFile: string;

  /** File editor. */
  readonly editorView: string;
  readonly formView: string;
  readonly formViewDescription: string;
  readonly textView: string;
  readonly textViewDescription: string;
  readonly back: (name: string) => string;
  readonly jumpTo: (name: string) => string;
  readonly deleteSelected: (count: number) => string;
  readonly selectEntry: (key: string) => string;
  readonly resetEntry: (savedValue: string) => string;
  readonly newEntry: string;
  readonly changesInside: (count: number) => string;
  readonly entryCount: (count: number) => string;
  readonly openMapping: (key: string) => string;
  readonly emptyMapping: string;
  readonly notEditable: string;
  readonly stepHint: string;
  readonly invalidValue: Readonly<Record<WritableEntryType, string>>;
  readonly addEntry: string;
  readonly newKey: string;
  readonly newType: string;
  readonly newValue: string;
  readonly typeNames: Readonly<Record<WritableEntryType | "mapping", string>>;
  readonly valuePlaceholders: Readonly<Record<WritableEntryType | "mapping", string>>;
  readonly keyProblems: Readonly<Record<NewKeyProblem, string>>;
  readonly add: string;
  readonly cancel: string;
  readonly addListItem: (key: string) => string;
  readonly invalidListItem: string;
  readonly removeListItem: (item: string) => string;
  readonly confirmDeleteTitle: (count: number) => string;
  readonly confirmDeleteBody: string;
  readonly confirmDelete: string;
  readonly changeCount: (count: number) => string;
  readonly noChanges: string;
  readonly discardChanges: string;
  readonly save: string;
  readonly saveTooltip: string;
  readonly saving: string;
  readonly saveFailed: (message: string) => string;
  readonly reload: string;
  readonly savedTextNote: string;
  readonly notAMapping: string;

  readonly connecting: string;
  readonly disconnected: string;
  readonly waitingForServer: string;
  readonly renderFailed: string;
  readonly connected: string;
  readonly disconnectedNotice: (retryInSeconds: number) => string;

  readonly autoApply: string;
  readonly autoApplyDescription: string;
  readonly apply: string;
  readonly applyTooltip: string;
  readonly applying: string;
  readonly applyFailed: (message: string) => string;
  readonly savedNotApplied: string;
  readonly saveAndApply: string;
  readonly cancelSave: string;

  readonly filter: string;
  readonly filterTooltip: string;
  readonly filterPlaceholder: string;
  readonly closeFilter: string;
  readonly shownCount: (shown: number, total: number) => string;
  readonly noMatchingKeys: (query: string) => string;
  readonly noMatchingFiles: (query: string) => string;

  readonly changedElsewhere: string;
  readonly changedElsewhereWithDraft: string;
  readonly removedElsewhere: string;
  readonly readAgain: string;
  readonly loadLatestDiscardingDraft: string;
  readonly moreChangedLines: (count: number) => string;
}
