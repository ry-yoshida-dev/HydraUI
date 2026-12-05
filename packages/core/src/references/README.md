# references

## Overview

Configs a YAML file refers to through its defaults list: reading the list's entries, changing them, the folders that
can be referred to, and the edits that save changed references.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigReference.ts](ConfigReference.ts) | One reference: the key as written, its group, the option chosen and the key it is shown as |
| [DefaultsEntry.ts](DefaultsEntry.ts) | Item of a defaults list naming a group, with its keyword, package and option |
| [GroupKey.ts](GroupKey.ts) | Group and package of a `group@package` key |
| [parseGroupKey.ts](parseGroupKey.ts) | Splitting a `group@package` key |
| [readDefaultsEntry.ts](readDefaultsEntry.ts) | Reading an item as an entry, checking group names, and naming an entry's config |
| [packageKeywords.ts](packageKeywords.ts) | `_here_`, `_global_` and `_name_`, the packages Hydra gives a meaning |
| [ReferenceTarget.ts](ReferenceTarget.ts) | Where a reference places its config: keys from the file's level or from the top |
| [referenceTargetOf.ts](referenceTargetOf.ts) | Working out that place from a reference's group and package |
| [FileDefaultsList.ts](FileDefaultsList.ts) | A file's defaults list: what its `defaults` key holds, its items, their comments, references and taken names |
| [fileDefaults.ts](fileDefaults.ts) | A file's keys with its defaults list changed, replaced or left out, and its references |
| [defaultsList.ts](defaultsList.ts) | References and taken names of a list, and the list after a change or an edit |
| [ReferenceEdit.ts](ReferenceEdit.ts) | One edit of a reference: choose, include or exclude, and how an included one is written and placed |
| [referenceEdits.ts](referenceEdits.ts) | Edits turning one defaults list into another, placing included entries where they are drafted |
| [ReferenceDestination.ts](ReferenceDestination.ts) | Where a new reference puts its config: under a key, at the file's level or at the top of the config |
| [ReferenceKeyProblem.ts](ReferenceKeyProblem.ts) | Why a key cannot be given to a new reference |
| [referenceIdentityOf.ts](referenceIdentityOf.ts) | The key a new reference is written with, and checking the key its config goes under |
| [ReferenceFolder.ts](ReferenceFolder.ts) | Folder a new reference can be made to, with its files |
| [referenceFoldersOf.ts](referenceFoldersOf.ts) | Options of every folder, the folders a file can refer to, and a reference's folder |
| [OptionFile.ts](OptionFile.ts) | Folder and option a YAML file stands for |
| [optionFiles.ts](optionFiles.ts) | File names and paths of options, and the option of a file |
