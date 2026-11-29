# references

## Overview

Configs a YAML file refers to through its defaults list: reading them from the file's keys, the files that can be
referred to, and the edits that save changed references.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigReference.ts](ConfigReference.ts) | One reference: the key as written, its group, the option chosen and the key it is shown as |
| [referencesOf.ts](referencesOf.ts) | References of a file, read from its `defaults` key |
| [ReferenceFolder.ts](ReferenceFolder.ts) | Folder a new reference can be made to, with its files |
| [referenceFoldersOf.ts](referenceFoldersOf.ts) | Folders a file can refer to, and the files of a reference's folder |
| [referenceEdits.ts](referenceEdits.ts) | Edits turning one defaults list into another |
