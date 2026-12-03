import { describeValue } from "@/domain/entries/describeValue.js";
import type { EditSummary } from "@/domain/history/EditSummary.js";
import type { ExplorerLabels } from "./ExplorerLabels.js";

/**
 * English text of the config explorer.
 */
export const englishExplorerLabels: ExplorerLabels = {
  view: "View",
  structure: "Structure",
  structureDescription: "Configs the composition loads, nested under the config whose defaults list loads them",
  files: "Files",
  filesDescription: "Every YAML file of the config directory, with the ones not used by the current config dimmed",

  inUse: "In use",
  unused: "Not used",
  notAFile: "Structured config",
  notAFileDescription: "Registered from Python, so there is no file to show",

  structureMap: "Configs loaded",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoomLevel: "Zoom level",
  fitMap: "Fit the whole map",
  dependencies: "Dependencies",
  dependenciesDescription:
    "Draws an arrow wherever a file reads a value of another file through ${...}: orange to the files the chosen file reads, green from the files reading it",
  fileTree: "Config directory",
  expand: (name: string) => `Expand ${name}`,
  collapse: (name: string) => `Collapse ${name}`,
  noFiles: "The config directory has no YAML files.",

  fileText: "File contents",
  noFileChosen: "Choose a file to see its contents.",
  loadingFile: "Reading the file…",
  readFailed: (message: string) => `Could not read the file: ${message}`,
  emptyFile: "The file is empty.",

  editorView: "View",
  formView: "Form",
  formViewDescription: "Edit keys and values in fields",
  textView: "YAML",
  textViewDescription: "The file as it is written",
  back: (name: string) => `Back to ${name}`,
  nothingToGoBackTo: "Nothing to go back to",
  jumpTo: (name: string) => `${name} (go to another level)`,
  deleteSelected: (count: number) => (count === 0 ? "Check the keys to delete" : `Delete ${count} selected`),
  selectEntry: (key: string) => `Select ${key}`,
  entryCount: (count: number) => (count === 1 ? "1 key" : `${count} keys`),
  openMapping: (key: string) => `Open ${key}`,
  emptyMapping: "No keys yet.",
  notEditable: "This value cannot be edited in the form; see it in the YAML view",
  stepHint: "↑↓ to step, Shift for ×10",
  invalidValue: {
    integer: "Enter a whole number",
    float: "Enter a number",
    boolean: "Enter true or false",
    string: "Enter text",
    null: "null takes no value",
    list: "Enter items separated by commas, optionally in [ ]; quote text that holds commas",
  },
  addEntry: "Add a key",
  keysFixed: "This server lets only values be changed; keys cannot be added or deleted here.",
  addKind: "What to add",
  addKindNew: "New",
  addKindReference: "Reference",
  referenceOnlyAtTop: "References are added at the top level of a file",
  referenceFolder: "Folder",
  referenceFile: "File",
  noReferenceFolders: "No folder next to this file holds YAML files.",
  referenceDestination: "How to write it",
  referenceUnderKey: (key: string) => `Write it under ${key}:`,
  referenceHere: (fileName: string) => `Write it straight into ${fileName}, with no key`,
  referenceGlobal: "Write it straight at the top of the whole config, with no key",
  referenceKeyProblems: {
    empty: "Enter a key",
    invalid: "Keys cannot hold . [ ] @ or spaces",
    duplicate: "This file already has a key or reference of that name",
    reserved: "_here_ and _global_ cannot be keys; choose one of the options with no key below",
  },
  referenceResult: "Result in the whole config",
  referenceResultLoading: "Loading…",
  referenceResultFailed: (message: string) => `Could not read the file: ${message}`,
  referenceClashes: { fileWins: "this file's value is kept", alsoAtTop: "key already there" },
  referenceSameAtTop: "This file is the top of the config, so both options with no key give the same result.",
  referenceFileNotLoaded: "The config as composed does not load this file, so the result starts at this file's level.",
  referenceOption: (key: string) => `File ${key} refers to`,
  openReference: (file: string) => `Open ${file}`,
  severalOptions: (options: readonly string[]) =>
    `Selects several files (${options.map((option: string) => `${option}.yaml`).join(", ")}); change them in the file.`,
  newKey: "Key",
  newType: "Type",
  newValue: "Value",
  typeNames: { string: "str", integer: "int", float: "float", boolean: "bool", list: "list", null: "null", mapping: "dict" },
  valuePlaceholders: {
    string: "text",
    integer: "10",
    float: "0.5",
    boolean: "true or false",
    list: "a, b, c",
    null: "No value",
    mapping: "Add its keys afterwards",
  },
  keyProblems: {
    empty: "Enter a key",
    invalid: "Keys cannot hold . [ ] or start or end with spaces",
    duplicate: "This level already has that key",
  },
  add: "Add",
  cancel: "Cancel",
  addListItem: (key: string) => `Add to ${key}`,
  invalidListItem: "Close the quote, or enter one value; whole numbers must be within ±9007199254740991",
  removeListItem: (item: string) => `Remove ${item}`,
  confirmDeleteTitle: (count: number) => (count === 1 ? "Delete 1 key?" : `Delete ${count} keys?`),
  confirmDeleteBody: "Nested keys go with everything inside them. They are removed from the file at once.",
  confirmDelete: "Delete",
  saveFailed: (message: string) => `Could not save: ${message}`,
  retrySave: "Try again",
  discardAndReload: "Discard and reload",
  savedTextNote: "The file as it is written.",
  notAMapping: "The top of this file is not a list of keys, so it cannot be edited in the form.",

  connecting: "Connecting to the config server…",
  disconnected: "Cannot reach the config server. Retrying…",
  waitingForServer: "Waiting for the config…",
  renderFailed: "Could not show the config.",
  connected: "Connected to the config server",
  disconnectedNotice: (retryInSeconds: number) => `Lost the connection to the config server. Reconnecting in ${retryInSeconds} s.`,

  filter: "Filter",
  filterTooltip: "Filter files and keys (⌘F / Ctrl+F)",
  filterPlaceholder: "Filter files and keys",
  closeFilter: "Close",
  shownCount: (shown: number, total: number) => `Showing ${shown} of ${total}`,
  noMatchingKeys: (query: string) => `No key here matches “${query}”.`,
  noMatchingFiles: (query: string) => `No file matches “${query}”.`,

  undo: "Undo",
  undoTooltip: (change: string | undefined) =>
    change === undefined ? "Undo (⌘Z / Ctrl+Z)\nNothing to undo" : `Undo (⌘Z / Ctrl+Z)\n${change}`,
  redo: "Redo",
  redoTooltip: (change: string | undefined) =>
    change === undefined ? "Redo (⇧⌘Z / Ctrl+Y)\nNothing to redo" : `Redo (⇧⌘Z / Ctrl+Y)\n${change}`,
  undoHistory: "Change history",
  undoCount: (count: number) => (count === 1 ? "Undo 1 change" : `Undo ${count} changes`),
  editSummary: (summary: EditSummary) => {
    switch (summary.kind) {
      case "value":
        return `${summary.key}: ${summary.before === undefined ? "" : `${describeValue(summary.before)} → `}${describeValue(summary.after)}`;
      case "option":
        return `${summary.name}: ${summary.before === undefined ? "" : `${summary.before} → `}${summary.after}`;
      case "added":
        return `Added ${summary.key}`;
      case "removed":
        return `Deleted ${summary.keys.join(", ")}`;
      case "several":
        return `${summary.count} changes`;
      default: {
        const unreachable: never = summary;
        throw new TypeError(`Unknown change: ${JSON.stringify(unreachable)}`);
      }
    }
  },
  changeInFile: (change: string, path: string) => `${change} · ${path}`,
  historyChangedElsewhere: (path: string) => `${path} was changed elsewhere, so its changes can no longer be undone.`,
  cannotUndo: (path: string, keys: readonly string[]) =>
    `Could not undo the change of ${path}: ${keys.join(", ")} cannot be written back from here. Change them in the file.`,
  cannotRedo: (path: string, keys: readonly string[]) =>
    `Could not redo the change of ${path}: ${keys.join(", ")} cannot be written back from here. Change them in the file.`,
  undoFailed: (message: string) => `Could not undo: ${message}`,
  redoFailed: (message: string) => `Could not redo: ${message}`,
  changeRefused: (message: string) => `This change cannot be made: ${message}`,
  dismiss: "Dismiss",

  openDoc: (name: string) => `Explanation of ${name}`,
  docPane: "Explanation",
  closeDoc: "Close the explanation",
  showDoc: "Show the explanation",
  hideDoc: "Hide the explanation",
  backToKeys: (fileName: string) => `Back to ${fileName}`,
  noKeyDoc: (key: string) => `${key} has no explanation.`,
  noFileDoc: "This file has no explanation of its own.",
  unmatchedDocSections: (headings: readonly string[]) =>
    `Not shown, as no key of this file is named so: ${headings.map((heading: string) => `## ${heading}`).join(", ")}`,
  changedElsewhere: "File changed.",
  changedElsewhereWithDraft: "File changed. Your unsaved edits conflict with it.",
  removedElsewhere: "File was deleted or moved.",
  readAgain: "Reload",
  loadLatestDiscardingDraft: "Discard and reload",
  moreChangedLines: (count: number) => `${count} more lines`,
};
