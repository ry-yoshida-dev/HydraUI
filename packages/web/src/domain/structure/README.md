# structure

## Overview

Geometry of the structure map and how its configs relate to the chosen one through dependencies.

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
| [nodeBoxOf.ts](nodeBoxOf.ts) | Zoom factor of a drawn container, and a box inside it at its own size |
| [sourceCaption.ts](sourceCaption.ts) | Directory line of a config's box, as `group@package` when placed elsewhere |
| [DependencyRole.ts](DependencyRole.ts) | Whether the chosen config reads from a config or is read by it |
| [configPathsOf.ts](configPathsOf.ts) | Configs written in a file |
| [dependencyRolesOf.ts](dependencyRolesOf.ts) | Role of each config linked to the chosen ones |
| [linkRoleOf.ts](linkRoleOf.ts) | Role of a link toward the chosen configs |
| [linkCurve.test.ts](linkCurve.test.ts), [isSameLayout.test.ts](isSameLayout.test.ts), [mapView.test.ts](mapView.test.ts), [sourceCaption.test.ts](sourceCaption.test.ts), [configPathsOf.test.ts](configPathsOf.test.ts), [dependencyRoles.test.ts](dependencyRoles.test.ts), [panView.test.ts](panView.test.ts), [wheelZoomFactor.test.ts](wheelZoomFactor.test.ts), [nodeBoxOf.test.ts](nodeBoxOf.test.ts) | Tests |
