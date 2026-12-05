# rows

## Overview

One row per key or reference of the level shown, each with a check box selecting it for deletion and its explanation.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ValueEntryRow.tsx](ValueEntryRow.tsx) | Key holding a value: check box, key, type, control, and the mark of its final value |
| [ValueEntryRowProps.ts](ValueEntryRowProps.ts) | Props of `ValueEntryRow` |
| [MappingEntryRow.tsx](MappingEntryRow.tsx) | Key holding keys, opening the next level |
| [MappingEntryRowProps.ts](MappingEntryRowProps.ts) | Props of `MappingEntryRow` |
| [ReferenceEntryRow.tsx](ReferenceEntryRow.tsx) | Key taken from another file: check box, key, file switched within its folder, opening the file |
| [ReferenceEntryRowProps.ts](ReferenceEntryRowProps.ts) | Props of `ReferenceEntryRow` |
| [EntryCheck.tsx](EntryCheck.tsx) | Check box of a row, disabled with its reason where rows cannot be deleted |
| [EntryCheckProps.ts](EntryCheckProps.ts) | Props of `EntryCheck` |
| [ExplainedEntry.tsx](ExplainedEntry.tsx) | Box around a row naming its key, with its explanation opened inline |
| [ExplainedEntryProps.ts](ExplainedEntryProps.ts) | Props of `ExplainedEntry` |
