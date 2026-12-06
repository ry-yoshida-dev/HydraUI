# components

## Overview

Reusable controls of the parts.

## Components

| Component | Responsibility |
|-----------|----------------|
| [icons](icons/README.md) | Glyphs and marks |
| [IconButton.tsx](IconButton.tsx) | Icon-only button with tooltip |
| [IconButtonProps.ts](IconButtonProps.ts) | Props of `IconButton` |
| [Toggle.tsx](Toggle.tsx) | On/off switch, telling why when disabled |
| [ToggleProps.ts](ToggleProps.ts) | Props of `Toggle` |
| [SegmentedControl.tsx](SegmentedControl.tsx) | Radio group drawn as segments, moved with the arrow keys |
| [SegmentedControlProps.ts](SegmentedControlProps.ts) | Props of `SegmentedControl` |
| [SegmentOption.ts](SegmentOption.ts) | One choice of a segmented control |
| [PopupMenu.tsx](PopupMenu.tsx) | Button opening a list of choices, moved with the arrow keys, with details and choices that cannot be made |
| [PopupMenuProps.ts](PopupMenuProps.ts) | Props of `PopupMenu` |
| [MenuItem.ts](MenuItem.ts) | One choice of a popup menu |
| [AnchoredMenu.tsx](AnchoredMenu.tsx) | Menu shown by the button opening it, moved with the arrow keys |
| [AnchoredMenuProps.ts](AnchoredMenuProps.ts) | Props of `AnchoredMenu` |
| [PopoverButton.tsx](PopoverButton.tsx) | Button opening a small panel of details below it, closed with Escape, a click elsewhere or the focus leaving it |
| [PopoverButtonProps.ts](PopoverButtonProps.ts) | Props of `PopoverButton` |
| [TooltipLayer.tsx](TooltipLayer.tsx) | Tooltips of elements with `data-tooltip` |
| [TooltipLayerProps.ts](TooltipLayerProps.ts) | Props of `TooltipLayer` |
| [RenderErrorBoundary.tsx](RenderErrorBoundary.tsx) | Keeping a render failure inside a part |
| [RenderErrorBoundaryProps.ts](RenderErrorBoundaryProps.ts) | Props of `RenderErrorBoundary` |
| [PartRoot.tsx](PartRoot.tsx) | Root of a part: style sheet, text, tooltips and render failures |
| [PartRootProps.ts](PartRootProps.ts) | Props of `PartRoot` |
| [InsidePartContext.ts](InsidePartContext.ts) | Whether a part is drawn inside another |
| [ReadProgressView.tsx](ReadProgressView.tsx) | Something read from the server, or that it is being read or failed |
| [ReadProgressViewProps.ts](ReadProgressViewProps.ts) | Props of `ReadProgressView` |
| [Notice.tsx](Notice.tsx) | Band telling of something that went wrong or needs a look, optionally dismissed |
| [NoticeProps.ts](NoticeProps.ts) | Props of `Notice` |
| [Select.tsx](Select.tsx) | Native select drawn with a chevron, telling why when disabled |
| [SelectProps.ts](SelectProps.ts) | Props of `Select` |
| [Highlighted.tsx](Highlighted.tsx) | Text with the part a filter matched marked |
| [HighlightedProps.ts](HighlightedProps.ts) | Props of `Highlighted` |
