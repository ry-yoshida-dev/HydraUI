# structure

## Overview

Map of the configs a composition loads, nested as their defaults lists load them, with the dependencies between them drawn as arrows.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigStructureMap.tsx](ConfigStructureMap.tsx) | The map: primary config on top, loaded configs branching to the right, zoomed and moved like a map, with a switch for dependencies |
| [ConfigStructureMapProps.ts](ConfigStructureMapProps.ts) | Props of `ConfigStructureMap` |
| [SourceBranch.tsx](SourceBranch.tsx) | A config with the configs it loads, joined by lines |
| [SourceBranchProps.ts](SourceBranchProps.ts) | Props of `SourceBranch` |
| [SourceNode.tsx](SourceNode.tsx) | Box of one config: directory (as `group@package` when placed elsewhere) and file name |
| [SourceNodeProps.ts](SourceNodeProps.ts) | Props of `SourceNode` |
| [DependencyLinks.tsx](DependencyLinks.tsx) | Arrows from each config to the configs it reads values from |
| [DependencyLinksProps.ts](DependencyLinksProps.ts) | Props of `DependencyLinks` |
| [DependencyRole.ts](DependencyRole.ts) | Whether the chosen config reads from a config or is read by it |
| [NodeBox.ts](NodeBox.ts) | Position and size of a config's box on the map |
| [linkCurve.ts](linkCurve.ts) | Path of an arrow between two boxes |
