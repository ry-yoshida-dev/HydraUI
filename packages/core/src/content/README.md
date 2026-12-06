# content

## Overview

Keys of a YAML file as the server reads them, checks of new keys, and the values typed for them: reading, guessing the
type of, converting, writing and stepping them. Drafts of changes build on these.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileContent.ts](ConfigFileContent.ts) | A file as last read or saved: text, revision and keys |
| [EditScope.ts](EditScope.ts) | Edits the server accepts: all of them, or only values and option choices |
| [FileEntry.ts](FileEntry.ts) | Key of a file: one holding keys or one holding a value |
| [FileMappingEntry.ts](FileMappingEntry.ts) | Key holding keys |
| [FileValueEntry.ts](FileValueEntry.ts) | Key holding a value |
| [EntryLayout.ts](EntryLayout.ts) | How a key is written: the comment lines above it, its comment spacing, and the comments above defaults entries |
| [ValueEntryType.ts](ValueEntryType.ts) | Types of values, and those a value can be written as, in the order they are offered |
| [entryPaths.ts](entryPaths.ts) | Finding, replacing, inserting and removing the key at a path |
| [isValueOfType.ts](isValueOfType.ts) | Whether a value can be written as a type |
| [convertEntryValue.ts](convertEntryValue.ts) | The value a key holds once its type is changed, or why it cannot be |
| [formatEntryText.ts](formatEntryText.ts) | Text a value is edited as, read back as the same value |
| [formatListItem.ts](formatListItem.ts) | Text an item of a list is edited as, read back as the same item |
| [checkKey.ts](checkKey.ts) | Checks every new key or reference key shares, followed by checks of its own |
| [checkNewKey.ts](checkNewKey.ts) | Whether a key can be added to a mapping |
| [NewKeyProblem.ts](NewKeyProblem.ts) | Why a key cannot be added |
| [nonFiniteFloats.ts](nonFiniteFloats.ts) | Floats JSON cannot hold, as the protocol spells them |
| [parseEntryValue.ts](parseEntryValue.ts) | Reading values and list items typed for a key |
| [fitsEntryType.ts](fitsEntryType.ts) | Whether a value typed for a new key can be kept as a type |
| [inferEntryType.ts](inferEntryType.ts) | Guessing the type of a value typed for a new key |
| [EntryValueParseResult.ts](EntryValueParseResult.ts) | Value read from typed text, or the failure to read one |
| [stepNumber.ts](stepNumber.ts) | Arrow-key steps of a number, scaled to its magnitude |
