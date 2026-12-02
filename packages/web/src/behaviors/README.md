# behaviors

## Overview

React hooks: a session and the files read through it, undo and redo across files, the explanation shown, popups and their keys, and the zooming and measuring of the structure map.

## Components

| Component | Responsibility |
|-----------|----------------|
| [useConfigSession.ts](useConfigSession.ts) | Session connected over WebSocket while mounted |
| [UseConfigSessionOptions.ts](UseConfigSessionOptions.ts) | Options of `useConfigSession` |
| [useSessionSnapshot.ts](useSessionSnapshot.ts) | Current snapshot of a session |
| [useConfigFile.ts](useConfigFile.ts) | Text and keys of a config file, replaced after saving or read again on request |
| [ConfigFileHandle.ts](ConfigFileHandle.ts) | Result of `useConfigFile` |
| [ConfigFileState.ts](ConfigFileState.ts) | Progress of reading a config file |
| [useAutoSave.ts](useAutoSave.ts) | Saving each change to a config file as it is made |
| [AutoSave.ts](AutoSave.ts) | Result of `useAutoSave` |
| [AutoSaveState.ts](AutoSaveState.ts) | Progress of saving |
| [DraftChange.ts](DraftChange.ts) | One change to the keys of a file |
| [useEditHistory.ts](useEditHistory.ts) | Undo and redo of the saves of every file of a panel |
| [EditHistoryHandle.ts](EditHistoryHandle.ts) | Result of `useEditHistory` |
| [EditRecorder.ts](EditRecorder.ts) | Where a part reports its saves to be undone |
| [HistoryProblem.ts](HistoryProblem.ts) | Why an undo or redo stopped |
| [useFileDoc.ts](useFileDoc.ts) | Which explanation of a file is shown, and the focus coming back from it |
| [FileDocHandle.ts](FileDocHandle.ts) | Result of `useFileDoc` |
| [useAnchoredPopup.ts](useAnchoredPopup.ts) | Placing a popup below the button opening it, and closing it |
| [useMenuKeys.ts](useMenuKeys.ts) | Arrow keys, Home, End, Escape and Tab in a popup menu |
| [useBesideBounds.ts](useBesideBounds.ts), [BesideBounds.ts](BesideBounds.ts) | Placing a pane beside an element, on the side with more room |
| [useConfigFileText.ts](useConfigFileText.ts) | Text of a config file, for `ConfigFileView` |
| [useZoomPan.ts](useZoomPan.ts) | Zooming with the wheel or a pinch and moving by dragging, as on a map |
| [ZoomPan.ts](ZoomPan.ts) | Result of `useZoomPan` |
| [useNodeBoxes.ts](useNodeBoxes.ts) | Boxes of the configs drawn on a map, unaffected by its zoom |
| [useOutsideChange.ts](useOutsideChange.ts) | Whether a file shown was changed by another client or program |
| [OutsideChange.ts](OutsideChange.ts) | What became of a file changed elsewhere |
