# content

## Overview

Keys of a YAML file as the server reads them, and the unsaved changes made to them before they are saved.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileContent.ts](ConfigFileContent.ts) | A file as last read or saved: text, revision and keys |
| [EditScope.ts](EditScope.ts) | Edits the server accepts: all of them, or only values and option choices |
| [FileEntry.ts](FileEntry.ts) | Key of a file: one holding keys or one holding a value |
| [FileMappingEntry.ts](FileMappingEntry.ts) | Key holding keys |
| [FileValueEntry.ts](FileValueEntry.ts) | Key holding a value |
| [EntryLayout.ts](EntryLayout.ts) | How a key is written: the comment lines above it, its comment spacing, and the comments above defaults entries |
| [withLayouts.ts](withLayouts.ts) | Reading how each key is written from the file's text |
| [ValueEntryType.ts](ValueEntryType.ts) | Types of values, and those a value can be written as, in the order they are offered |
| [FileDraft.ts](FileDraft.ts) | Unsaved changes to the keys and references, checked as they are made, and what their edits cannot save |
| [fileEditsBetween.ts](fileEditsBetween.ts) | Edits turning one set of a file's keys into another, keys and references alike |
| [DraftRefusal.ts](DraftRefusal.ts) | Error of a change a draft refuses, and why it refuses it |
| [FileEdit.ts](FileEdit.ts) | One edit sent to the server: set, add or remove a key, or a reference edit, and where an added key goes |
| [entryPaths.ts](entryPaths.ts) | Finding, replacing, inserting and removing the key at a path |
| [keptKeys.ts](keptKeys.ts) | Keys a draft's edits leave in place, the others being removed and added again |
| [applyFileEdits.ts](applyFileEdits.ts) | Keys as the server leaves them after edits |
| [UnsavableChange.ts](UnsavableChange.ts) | Difference between a draft and what its edits save, and why |
| [unsavableChangesOf.ts](unsavableChangesOf.ts) | Finding those differences |
| [isValueOfType.ts](isValueOfType.ts) | Whether a value can be written as a type |
| [convertEntryValue.ts](convertEntryValue.ts) | The value a key holds once its type is changed, or why it cannot be |
| [formatEntryText.ts](formatEntryText.ts) | Text a value is edited as, read back as the same value |
| [untypedValues.ts](untypedValues.ts) | Values written with no type of their own: interpolations and `???` |
| [checkKey.ts](checkKey.ts) | Checks every new key or reference key shares, followed by checks of its own |
| [checkNewKey.ts](checkNewKey.ts) | Whether a key can be added to a mapping |
| [NewKeyProblem.ts](NewKeyProblem.ts) | Why a key cannot be added |
| [nonFiniteFloats.ts](nonFiniteFloats.ts) | Floats JSON cannot hold, as the protocol spells them |
| [parseEntryValue.ts](parseEntryValue.ts) | Reading values and list items typed for a key |
| [fitsEntryType.ts](fitsEntryType.ts) | Whether a value typed for a new key can be kept as a type |
| [inferEntryType.ts](inferEntryType.ts) | Guessing the type of a value typed for a new key |
| [EntryValueParseResult.ts](EntryValueParseResult.ts) | Value read from typed text, or the failure to read one |
