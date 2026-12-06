import type { NewKeyProblem, ProtocolProblem, ReferenceKeyProblem, WritableEntryType } from "@hydra-ui/core";

import type { EditSummaryWords } from "@/domain/history/EditSummaryWords.js";

/**
 * Text of the config explorer and its parts; replace entries to translate it.
 */
export interface ExplorerLabels extends EditSummaryWords {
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
  /** Name of the map's viewport, telling the keys that move and zoom it. */
  readonly mapViewport: string;
  readonly fitMap: string;
  /** Switch drawing the values one config reads from another as arrows. */
  readonly dependencies: string;
  readonly dependenciesDescription: string;
  /** Why the dependencies switch is off and cannot be turned on: the server sent none. */
  readonly dependenciesUnavailable: string;
  readonly fileTree: string;
  /** Why directories cannot be folded while the files are filtered. */
  readonly foldingWhileFiltering: string;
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
  /** Why a reference cannot be added when the folder chosen has no file. */
  readonly noReferenceFile: string;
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
  /** Why a reference selecting several files cannot be switched or opened here, given their file names. */
  readonly severalOptions: (files: readonly string[]) => string;
  /** Why the file a reference names cannot be opened: it is not in the config directory. */
  readonly referenceFileMissing: (file: string) => string;
  /** Why referenced files cannot be opened, where the editor is given no way to open them. */
  readonly cannotOpenHere: string;
  /** Marks a reference among the keys listed for deletion. */
  readonly referenceTag: string;
  readonly newKey: string;
  readonly newKeyPlaceholder: string;
  readonly newType: string;
  readonly newValue: string;
  readonly typeNames: Readonly<Record<WritableEntryType | "mapping", string>>;
  readonly valuePlaceholders: Readonly<Record<WritableEntryType | "mapping", string>>;
  /** Headings of the columns of a level's rows. */
  readonly columns: { readonly key: string; readonly type: string; readonly value: string };
  /** Names of the types in a row's type column and the menu changing it. */
  readonly entryTypeNames: Readonly<Record<WritableEntryType, string>>;
  /** Accessible name of a row's type column, naming the type it shows. */
  readonly typeOf: (key: string, type: string) => string;
  readonly changeType: string;
  /** Shown in the type menu beside the type the value has now. */
  readonly currentType: string;
  /** Why a value cannot become each type, shown in the type menu. */
  readonly cannotConvert: Readonly<Record<WritableEntryType, string>>;
  /** An empty string, as the type menu previews it. */
  readonly emptyString: string;
  /** Why an interpolation has no type to change. */
  readonly interpolationHasNoType: string;
  /** Why `???` has no type to change. */
  readonly missingHasNoType: string;
  /** Placeholder of a key with no value: null or `???`. */
  readonly enterValue: string;
  /** No value, as the final value of a key shows it. */
  readonly emptyValue: string;
  readonly overriddenMark: string;
  readonly unresolvedMark: string;
  readonly missingMark: string;
  readonly resolvedMark: string;
  readonly finalValue: string;
  readonly writtenValue: string;
  readonly overriddenBy: string;
  /** Where a file loaded more than once was overridden, as a dotted path of the config. */
  readonly atPath: (path: string) => string;
  /** Name of a button opening a file, such as the one a reference names or one a value was overridden in. */
  readonly openFile: (file: string) => string;
  readonly resolvedValue: string;
  readonly refersTo: string;
  readonly cannotResolve: string;
  readonly missingDetail: string;
  readonly keyProblems: Readonly<Record<NewKeyProblem, string>>;
  readonly add: string;
  readonly cancel: string;
  readonly addListItem: (key: string) => string;
  readonly invalidListItem: string;
  readonly removeListItem: (item: string) => string;
  /** Name of the box of one item of a list, by its place from 1. */
  readonly listItem: (key: string, position: number) => string;
  /** Text of the button adding an item at the end of a list. */
  readonly addListRow: string;
  /** How an item of a list is moved, shown on the handle it is dragged by. */
  readonly moveListItem: string;
  /** Why an item of a list holding a list or mapping is not edited in its box. */
  readonly nestedListItem: string;
  readonly confirmDeleteTitle: (count: number) => string;
  readonly confirmDeleteBody: string;
  readonly confirmDelete: string;
  readonly saveFailed: (message: string) => string;
  /** Progress of saving the file shown, beside its name. */
  readonly saving: string;
  readonly saved: string;
  readonly notSaved: string;
  readonly retrySave: string;
  /** Why a failed save cannot be sent again now. */
  readonly retryNeedsConnection: string;
  readonly discardAndReload: string;
  readonly savedTextNote: string;
  readonly notAMapping: string;

  readonly connecting: string;
  readonly disconnected: string;
  readonly waitingForServer: string;
  readonly renderFailed: string;
  /** The server could not compose the config from the files as saved. */
  readonly compositionFailed: (message: string) => string;
  readonly connected: string;
  readonly disconnectedNotice: (retryInSeconds: number) => string;
  /** Connection closed by the application, which does not reconnect. */
  readonly connectionClosed: string;
  /** A message of the config protocol that could not be read. */
  readonly protocolProblems: Readonly<Record<ProtocolProblem["kind"], (message: string) => string>>;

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
  /** Note for the author: keys explained by more than one heading, of which only the first is shown. */
  readonly duplicateDocSections: (keys: readonly string[]) => string;

  readonly changedElsewhere: string;
  readonly changedElsewhereWithDraft: string;
  readonly removedElsewhere: string;
  readonly readAgain: string;
  readonly loadLatestDiscardingDraft: string;
  readonly moreChangedLines: (count: number) => string;
}
