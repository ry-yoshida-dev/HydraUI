# placement

## Overview

Where popups, tooltips and panes go on the screen, next to the element they belong to and inside the viewport.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ScreenBox.ts](ScreenBox.ts) | Box on the screen, such as an element's bounding rectangle |
| [ScreenPoint.ts](ScreenPoint.ts) | Top-left corner of something placed on the screen |
| [PopupAlignment.ts](PopupAlignment.ts) | Right edges together, or centered |
| [placeNextTo.ts](placeNextTo.ts) | Popup below an element, or above it where the room below is too short |
| [BesideBounds.ts](BesideBounds.ts) | Place of a pane beside an element |
| [besideBoundsOf.ts](besideBoundsOf.ts) | Pane beside an element on the side with more room, or over it |
| [isSameBounds.ts](isSameBounds.ts) | Whether two places of a pane are the same |
| [placeNextTo.test.ts](placeNextTo.test.ts), [besideBoundsOf.test.ts](besideBoundsOf.test.ts), [isSameBounds.test.ts](isSameBounds.test.ts) | Tests |
