# editor

## Overview

State of the file editor: the level shown of each file, the rows checked and the state of a level, the changes made
and refused, the final values of the keys, and the focus kept in the editor.

## Components

| Component | Responsibility |
|-----------|----------------|
| [useLevels.ts](useLevels.ts) | The level shown of each file, kept while it still exists |
| [LevelNavigation.ts](LevelNavigation.ts) | Result of `useLevels` |
| [useLevelState.ts](useLevelState.ts) | State of the level shown, back to its initial value on another level |
| [useCheckedRows.ts](useCheckedRows.ts) | Rows checked for deletion, only those the level still has |
| [CheckedRows.ts](CheckedRows.ts) | Result of `useCheckedRows` |
| [useDraftChanges.ts](useDraftChanges.ts) | Changes made in the rows and the add form, and the last one refused |
| [DraftChanges.ts](DraftChanges.ts) | Result of `useDraftChanges` |
| [useFinalValues.ts](useFinalValues.ts) | What became of each value once composed, left out while it may be wrong |
| [FinalValuesOptions.ts](FinalValuesOptions.ts) | Options of `useFinalValues` |
| [useConfigLookups.ts](useConfigLookups.ts) | Folders, files and top keys the rows look up |
| [ConfigLookups.ts](ConfigLookups.ts) | Result of `useConfigLookups` |
| [useFocusKept.ts](useFocusKept.ts) | Giving the focus a place when the control holding it goes away |
