# references

## Overview

Configs a YAML file refers to through its defaults list: reading the list's entries, changing them, the folders that
can be referred to, and the edits that save changed references.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigReference.ts](ConfigReference.ts) | One reference: the key as written, its group, the option chosen and the key it is shown as |
| [DefaultsEntry.ts](DefaultsEntry.ts) | Item of a defaults list naming a group, with its keyword, package and option |
| [readDefaultsEntry.ts](readDefaultsEntry.ts) | Reading an item as an entry, checking group names, and naming an entry's config |
| [defaultsList.ts](defaultsList.ts) | References and taken names of a list, and the list after a change or an edit |
| [ReferenceEdit.ts](ReferenceEdit.ts) | One edit of a reference: choose, include or exclude, and how an included one is written and placed |
| [referenceEdits.ts](referenceEdits.ts) | Edits turning one defaults list into another, placing included entries where they are drafted |
| [ReferenceFolder.ts](ReferenceFolder.ts) | Folder a new reference can be made to, with its files |
| [referenceFoldersOf.ts](referenceFoldersOf.ts) | Options of every folder, the folders a file can refer to, and a reference's folder |
