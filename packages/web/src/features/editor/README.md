# editor

## Overview

Editing a YAML file of the config directory as a form, one level of keys at a time, saving each change to the file.
At the top of a file, the configs its defaults list refers to are shown as keys that can be switched to another file.
Keys with explanations open them where the application chooses. Each value shows its type, which can be changed, and
a mark where the config as composed does not take it as written.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileEditor.tsx](ConfigFileEditor.tsx) | The editor: reads the file and saves each change |
| [ConfigFileEditorProps.ts](ConfigFileEditorProps.ts) | Props of `ConfigFileEditor` |
| [EditorView.ts](EditorView.ts) | Form or YAML |
| [EditorBody.tsx](EditorBody.tsx) | The file being read, its YAML, an explanation in place of the keys, or the form |
| [EditorBodyProps.ts](EditorBodyProps.ts) | Props of `EditorBody` |
| [LevelForm.tsx](LevelForm.tsx) | Rows of one level of keys: references, values and nested keys |
| [LevelFormProps.ts](LevelFormProps.ts) | Props of `LevelForm` |
| [header](header/README.md) | Name of the file or key, going back, saving progress, deleting and switching to the YAML |
| [rows](rows/README.md) | One row per key or reference, with its check box and explanation |
| [values](values/README.md) | Controls of a value, its type, and the mark of its final value |
| [adding](adding/README.md) | Form adding a key or a reference at the end of a level |
| [notices](notices/README.md) | Notices of failed saves and outside changes, and the dialog asking before deleting |
