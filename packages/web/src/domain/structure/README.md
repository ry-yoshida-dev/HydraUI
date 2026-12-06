# structure

## Overview

Geometry of the structure map, how its configs relate to the chosen one through dependencies, and where the arrow
keys move between its configs.

## Components

| Component | Responsibility |
|-----------|----------------|
| [NodeBox.ts](NodeBox.ts) | Position and size of a config's box on the map |
| [isSameLayout.ts](isSameLayout.ts) | Whether two measurements place every box alike |
| [linkCurve.ts](linkCurve.ts) | Path of an arrow between two boxes |
| [MapView.ts](MapView.ts) | Zoom factor and offset of a map |
| [zoomView.ts](zoomView.ts) | Zooming around a point, within the zoom limits |
| [fitView.ts](fitView.ts) | View showing all of the content |
| [panView.ts](panView.ts) | Moving the content, keeping the zoom |
| [WheelDeltaUnit.ts](WheelDeltaUnit.ts) | What a wheel delta counts: pixels, lines or pages |
| [wheelZoomFactor.ts](wheelZoomFactor.ts) | Zoom factor of a wheel or pinch movement |
| [scaleOf.ts](scaleOf.ts) | Zoom factor of a drawn container |
| [nodeBoxOf.ts](nodeBoxOf.ts) | A box inside a zoomed container at the container's own size |
| [sourceCaption.ts](sourceCaption.ts) | Directory line of a config's box, as `group@package` when placed elsewhere |
| [sourceTrailOf.ts](sourceTrailOf.ts) | Configs from the primary config down to one of the map |
| [sourceMoveOf.ts](sourceMoveOf.ts) | Config an arrow key moves to on the map, along the loads |
| [DependencyRole.ts](DependencyRole.ts) | Whether the chosen config reads from a config or is read by it |
| [configPathsOf.ts](configPathsOf.ts) | Configs written in a file |
| [dependencyRolesOf.ts](dependencyRolesOf.ts) | Role of each config linked to the chosen ones |
| [linkRoleOf.ts](linkRoleOf.ts) | Role of a link toward the chosen configs |
| [configPathsOf.test.ts](configPathsOf.test.ts), [dependencyRolesOf.test.ts](dependencyRolesOf.test.ts), [fitView.test.ts](fitView.test.ts), [isSameLayout.test.ts](isSameLayout.test.ts), [linkCurve.test.ts](linkCurve.test.ts), [linkRoleOf.test.ts](linkRoleOf.test.ts), [nodeBoxOf.test.ts](nodeBoxOf.test.ts), [panView.test.ts](panView.test.ts), [scaleOf.test.ts](scaleOf.test.ts), [sourceCaption.test.ts](sourceCaption.test.ts), [sourceMoveOf.test.ts](sourceMoveOf.test.ts), [sourceTrailOf.test.ts](sourceTrailOf.test.ts), [wheelZoomFactor.test.ts](wheelZoomFactor.test.ts), [zoomView.test.ts](zoomView.test.ts) | Tests |
