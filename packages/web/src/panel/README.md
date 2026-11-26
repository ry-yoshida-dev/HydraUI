# panel

## Overview

The config panel and its frame: header, the config tree and the apply bar.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigPanel.tsx](ConfigPanel.tsx) | The panel: language, the tree, jumping to values, shortcuts |
| [ConfigPanelProps.ts](ConfigPanelProps.ts) | Props of `ConfigPanel` |
| [ConnectionIndicator.tsx](ConnectionIndicator.tsx) | Whether the config server is reachable |
| [ConnectionIndicatorProps.ts](ConnectionIndicatorProps.ts) | Props of `ConnectionIndicator` |
| [ApplyBar.tsx](ApplyBar.tsx) | Draft-to-running flow, command line, apply, discard, live mode and status |
| [ApplyBarProps.ts](ApplyBarProps.ts) | Props of `ApplyBar` |
| [CommandLine.tsx](CommandLine.tsx) | Command reproducing the draft, overrides marked by their operation |
| [CommandLineProps.ts](CommandLineProps.ts) | Props of `CommandLine` |
| [PanelStatus.ts](PanelStatus.ts) | Status line |
| [describePanelStatus.ts](describePanelStatus.ts) | Choosing what the status line tells |
| [PanelErrorBoundary.tsx](PanelErrorBoundary.tsx) | Containing render failures to the tree |
| [PanelErrorBoundaryProps.ts](PanelErrorBoundaryProps.ts) | Props of `PanelErrorBoundary` |
