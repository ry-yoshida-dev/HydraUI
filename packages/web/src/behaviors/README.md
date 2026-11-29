# hooks

## Overview

React hooks of the panel.

## Components

| Component | Responsibility |
|-----------|----------------|
| [useConfigSession.ts](useConfigSession.ts) | Session connected over WebSocket while mounted |
| [UseConfigSessionOptions.ts](UseConfigSessionOptions.ts) | Options of `useConfigSession` |
| [useSessionSnapshot.ts](useSessionSnapshot.ts) | Current snapshot of a session |
| [useConfigFileText.ts](useConfigFileText.ts) | Text of a config file read through a session |
| [useConfigFile.ts](useConfigFile.ts) | Text and keys of a config file, replaced after saving or read again on request |
| [ConfigFileHandle.ts](ConfigFileHandle.ts) | Result of `useConfigFile` |
| [ConfigFileState.ts](ConfigFileState.ts) | Progress of reading a config file |
| [useDraftText.ts](useDraftText.ts) | Text being typed into a field |
| [DraftText.ts](DraftText.ts) | Result of `useDraftText` |
| [useTreeFilter.ts](useTreeFilter.ts) | Filter of the config tree |
| [TreeFilter.ts](TreeFilter.ts) | Path text and scope of the filter |
| [TreeFilterState.ts](TreeFilterState.ts) | Result of `useTreeFilter` |
| [useOpenSet.ts](useOpenSet.ts) | Unfolded ribbons |
| [OpenSet.ts](OpenSet.ts) | Result of `useOpenSet` |
| [useReveal.ts](useReveal.ts) | Scrolling to and flashing a requested element |
| [useZoomPan.ts](useZoomPan.ts) | Zooming with the wheel or a pinch and moving by dragging, as on a map |
| [ZoomPan.ts](ZoomPan.ts) | Result of `useZoomPan` |
| [MapView.ts](MapView.ts) | Zoom factor and offset of a map |
| [useNodeBoxes.ts](useNodeBoxes.ts) | Boxes of the configs drawn on a map, unaffected by its zoom |
