# editor

## Overview

Editing a YAML file of the config directory as a form, one level of keys at a time, saving each change to the file.
At the top of a file, the configs its defaults list refers to are shown as keys that can be switched to another file.
Keys with explanations open them where the application chooses.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileEditor.tsx](ConfigFileEditor.tsx) | The editor: reads the file and saves each change |
| [ConfigFileEditorProps.ts](ConfigFileEditorProps.ts) | Props of `ConfigFileEditor` |
| [EditorHeader.tsx](EditorHeader.tsx) | File or key name, going back to any level above or to the file a reference was opened from, deleting checked keys, form or YAML |
| [EditorHeaderProps.ts](EditorHeaderProps.ts) | Props of `EditorHeader` |
| [EditorView.ts](EditorView.ts) | Form or YAML |
| [CheckedEntry.ts](CheckedEntry.ts) | A key or a reference checked for deletion |
| [EntryCheck.tsx](EntryCheck.tsx) | Check box of a row, disabled with its reason where rows cannot be deleted |
| [EntryCheckProps.ts](EntryCheckProps.ts) | Props of `EntryCheck` |
| [ValueEntryRow.tsx](ValueEntryRow.tsx) | Key holding a value: check box, key, control |
| [ValueEntryRowProps.ts](ValueEntryRowProps.ts) | Props of `ValueEntryRow` |
| [ReferenceEntryRow.tsx](ReferenceEntryRow.tsx) | Key taken from another file: check box, key, file switched within its folder, opening the file |
| [ReferenceEntryRowProps.ts](ReferenceEntryRowProps.ts) | Props of `ReferenceEntryRow` |
| [MappingEntryRow.tsx](MappingEntryRow.tsx) | Key holding keys, opening the next level |
| [MappingEntryRowProps.ts](MappingEntryRowProps.ts) | Props of `MappingEntryRow` |
| [EntryValueControl.tsx](EntryValueControl.tsx) | Control chosen by the type of a value |
| [EntryValueControlProps.ts](EntryValueControlProps.ts) | Props of `EntryValueControl` |
| [EntryTextInput.tsx](EntryTextInput.tsx) | Text box for numbers and strings |
| [EntryTextInputProps.ts](EntryTextInputProps.ts) | Props of `EntryTextInput` |
| [ListEntryInput.tsx](ListEntryInput.tsx) | Items of a list as chips |
| [ListEntryInputProps.ts](ListEntryInputProps.ts) | Props of `ListEntryInput` |
| [AddEntryForm.tsx](AddEntryForm.tsx) | Adding a key at the end of a level: a new key, or a reference to a file of a folder written under a key or with no key |
| [AddEntryFormProps.ts](AddEntryFormProps.ts) | Props of `AddEntryForm` |
| [ReferenceResult.tsx](ReferenceResult.tsx) | The config a new reference would give, shown while it is added |
| [ReferenceResultProps.ts](ReferenceResultProps.ts) | Props of `ReferenceResult` |
| [DeleteConfirmation.tsx](DeleteConfirmation.tsx) | Dialog asking before checked keys are deleted |
| [DeleteConfirmationProps.ts](DeleteConfirmationProps.ts) | Props of `DeleteConfirmation` |
| [SaveFailureNotice.tsx](SaveFailureNotice.tsx) | Notice of a failed save, with trying again or discarding |
| [SaveFailureNoticeProps.ts](SaveFailureNoticeProps.ts) | Props of `SaveFailureNotice` |
| [OutsideChangeNotice.tsx](OutsideChangeNotice.tsx) | Notice of a change made somewhere else, with the changed lines when changes are waiting to be saved |
| [OutsideChangeNoticeProps.ts](OutsideChangeNoticeProps.ts) | Props of `OutsideChangeNotice` |
