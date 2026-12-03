import type { NewKeyProblem, ReferenceKeyProblem, WritableEntryType } from "@hydra-ui/core";

import type { EditSummary } from "@/domain/history/EditSummary.js";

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
  readonly nothingToGoBackTo: string;
  readonly jumpTo: (name: string) => string;
  readonly deleteSelected: (count: number) => string;
  readonly selectEntry: (key: string) => string;
  readonly entryCount: (count: number) => string;
  readonly openMapping: (key: string) => string;
  readonly emptyMapping: string;
  readonly notEditable: string;
  readonly stepHint: string;
  readonly invalidValue: Readonly<Record<WritableEntryType, string>>;
  readonly addEntry: string;
  /** Why keys and references cannot be added or deleted, when the server lets only values be changed. */
  readonly keysFixed: string;
  /** What a new key is: one written in this file, or one taken from a file of a folder. */
  readonly addKind: string;
  readonly addKindNew: string;
  readonly addKindReference: string;
  readonly referenceOnlyAtTop: string;
  readonly referenceFolder: string;
  readonly referenceFile: string;
  readonly noReferenceFolders: string;
  /** Name of the choice of where a new reference writes its config. */
  readonly referenceDestination: string;
  /** Choices of where a new reference writes its config: under a key, into the file's level, at the top of the config. */
  readonly referenceUnderKey: (key: string) => string;
  readonly referenceHere: (fileName: string) => string;
  readonly referenceGlobal: string;
  readonly referenceKeyProblems: Readonly<Record<ReferenceKeyProblem, string>>;
  /** Heading of the config a new reference would give. */
  readonly referenceResult: string;
  readonly referenceResultLoading: string;
  readonly referenceResultFailed: (message: string) => string;
  /** Why a key the reference also writes keeps another value. */
  readonly referenceClashes: Readonly<Record<"fileWins" | "alsoAtTop", string>>;
  /** Why the two choices without a key give the same config for a file at the top of the config. */
  readonly referenceSameAtTop: string;
  /** Why the result starts at the file's level for a file the config does not load. */
  readonly referenceFileNotLoaded: string;
  readonly referenceOption: (key: string) => string;
  readonly openReference: (file: string) => string;
  /** Why a reference selecting several files cannot be switched or opened here. */
  readonly severalOptions: (options: readonly string[]) => string;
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
  readonly saveFailed: (message: string) => string;
  readonly retrySave: string;
  readonly discardAndReload: string;
  readonly savedTextNote: string;
  readonly notAMapping: string;

  readonly connecting: string;
  readonly disconnected: string;
  readonly waitingForServer: string;
  readonly renderFailed: string;
  readonly connected: string;
  readonly disconnectedNotice: (retryInSeconds: number) => string;

  readonly filter: string;
  readonly filterTooltip: string;
  readonly filterPlaceholder: string;
  readonly closeFilter: string;
  readonly shownCount: (shown: number, total: number) => string;
  readonly noMatchingKeys: (query: string) => string;
  readonly noMatchingFiles: (query: string) => string;

  /** Undo and redo across the files of the panel. */
  readonly undo: string;
  /** Tooltip of the undo button with its shortcut, naming the change it undoes, if any. */
  readonly undoTooltip: (change: string | undefined) => string;
  readonly redo: string;
  readonly redoTooltip: (change: string | undefined) => string;
  readonly undoHistory: string;
  readonly undoCount: (count: number) => string;
  /** A change, as listed in the history and its tooltips. */
  readonly editSummary: (summary: EditSummary) => string;
  readonly changeInFile: (change: string, path: string) => string;
  readonly historyChangedElsewhere: (path: string) => string;
  /** An undo or redo left alone because the keys named cannot be written back from the form. */
  readonly cannotUndo: (path: string, keys: readonly string[]) => string;
  readonly cannotRedo: (path: string, keys: readonly string[]) => string;
  readonly undoFailed: (message: string) => string;
  readonly redoFailed: (message: string) => string;
  /** A change the file cannot take, such as a value of the wrong type. */
  readonly changeRefused: (message: string) => string;
  readonly dismiss: string;

  /** Explanations of the file and its keys. */
  readonly openDoc: (name: string) => string;
  readonly docPane: string;
  readonly closeDoc: string;
  readonly showDoc: string;
  readonly hideDoc: string;
  readonly backToKeys: (fileName: string) => string;
  readonly noKeyDoc: (key: string) => string;
  readonly noFileDoc: string;
  /** Note for the author: headings of the explanation that name no key of the file, so they are never shown. */
  readonly unmatchedDocSections: (headings: readonly string[]) => string;

  readonly changedElsewhere: string;
  readonly changedElsewhereWithDraft: string;
  readonly removedElsewhere: string;
  readonly readAgain: string;
  readonly loadLatestDiscardingDraft: string;
  readonly moreChangedLines: (count: number) => string;
}
