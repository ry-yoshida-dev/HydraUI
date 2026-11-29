# editor

## Overview

Editing a YAML file of the config directory as a form, one level of keys at a time, and saving it to the file.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileEditor.tsx](ConfigFileEditor.tsx) | The editor: reads the file, keeps a draft per file, saves it |
| [ConfigFileEditorProps.ts](ConfigFileEditorProps.ts) | Props of `ConfigFileEditor` |
| [EditorHeader.tsx](EditorHeader.tsx) | File or key name, going back to any level above, deleting checked keys, form or YAML |
| [EditorHeaderProps.ts](EditorHeaderProps.ts) | Props of `EditorHeader` |
| [EditorView.ts](EditorView.ts) | Form or YAML |
| [ValueEntryRow.tsx](ValueEntryRow.tsx) | Key holding a value: check box, key, control, return to the saved value |
| [ValueEntryRowProps.ts](ValueEntryRowProps.ts) | Props of `ValueEntryRow` |
| [MappingEntryRow.tsx](MappingEntryRow.tsx) | Key holding keys, opening the next level |
| [MappingEntryRowProps.ts](MappingEntryRowProps.ts) | Props of `MappingEntryRow` |
| [EntryValueControl.tsx](EntryValueControl.tsx) | Control chosen by the type of a value |
| [EntryValueControlProps.ts](EntryValueControlProps.ts) | Props of `EntryValueControl` |
| [EntryTextInput.tsx](EntryTextInput.tsx) | Text box for numbers and strings |
| [EntryTextInputProps.ts](EntryTextInputProps.ts) | Props of `EntryTextInput` |
| [ListEntryInput.tsx](ListEntryInput.tsx) | Items of a list as chips |
| [ListEntryInputProps.ts](ListEntryInputProps.ts) | Props of `ListEntryInput` |
| [AddEntryForm.tsx](AddEntryForm.tsx) | Adding a key at the end of a level |
| [AddEntryFormProps.ts](AddEntryFormProps.ts) | Props of `AddEntryForm` |
| [DeleteConfirmation.tsx](DeleteConfirmation.tsx) | Dialog asking before checked keys are deleted |
| [DeleteConfirmationProps.ts](DeleteConfirmationProps.ts) | Props of `DeleteConfirmation` |
| [SaveBar.tsx](SaveBar.tsx) | Unsaved edits with discard and save, and reloading after a failed save |
| [SaveBarProps.ts](SaveBarProps.ts) | Props of `SaveBar` |
| [SaveState.ts](SaveState.ts) | Progress of saving |
| [OutsideChangeNotice.tsx](OutsideChangeNotice.tsx) | Notice of a change made somewhere else, with the changed lines when there are unsaved edits |
| [OutsideChangeNoticeProps.ts](OutsideChangeNoticeProps.ts) | Props of `OutsideChangeNotice` |
