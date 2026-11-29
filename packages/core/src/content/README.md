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
| [ValueEntryType.ts](ValueEntryType.ts) | Types of values, and those a value can be written as, in the order they are offered |
| [FileDraft.ts](FileDraft.ts) | Unsaved changes to the keys and references, and the edits that save them |
| [FileEdit.ts](FileEdit.ts) | One edit sent to the server: set, add or remove a key, or choose, include or exclude a reference |
| [checkNewKey.ts](checkNewKey.ts) | Whether a key can be added to a mapping |
| [NewKeyProblem.ts](NewKeyProblem.ts) | Why a key cannot be added |
| [parseEntryValue.ts](parseEntryValue.ts) | Reading values and list items typed for a key |
| [fitsEntryType.ts](fitsEntryType.ts) | Whether a value typed for a new key can be kept as a type |
| [inferEntryType.ts](inferEntryType.ts) | Guessing the type of a value typed for a new key |
| [EntryValueParseResult.ts](EntryValueParseResult.ts) | Value read from typed text, or the failure to read one |
