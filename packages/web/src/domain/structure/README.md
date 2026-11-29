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
| [sourceCaption.ts](sourceCaption.ts) | Directory line of a config's box, as `group@package` when placed elsewhere |
| [DependencyRole.ts](DependencyRole.ts) | Whether the chosen config reads from a config or is read by it |
| [configPathsOf.ts](configPathsOf.ts) | Configs written in a file |
| [dependencyRolesOf.ts](dependencyRolesOf.ts) | Role of each config linked to the chosen ones |
| [linkRoleOf.ts](linkRoleOf.ts) | Role of a link toward the chosen configs |
| [linkCurve.test.ts](linkCurve.test.ts), [isSameLayout.test.ts](isSameLayout.test.ts), [mapView.test.ts](mapView.test.ts), [sourceCaption.test.ts](sourceCaption.test.ts), [configPathsOf.test.ts](configPathsOf.test.ts), [dependencyRoles.test.ts](dependencyRoles.test.ts) | Tests |
