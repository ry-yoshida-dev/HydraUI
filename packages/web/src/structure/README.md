# structure

## Overview

Map of the configs a composition loads, nested as their defaults lists load them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigStructureMap.tsx](ConfigStructureMap.tsx) | The map: primary config on top, loaded configs branching to the right |
| [ConfigStructureMapProps.ts](ConfigStructureMapProps.ts) | Props of `ConfigStructureMap` |
| [SourceBranch.tsx](SourceBranch.tsx) | A config with the configs it loads, joined by lines |
| [SourceBranchProps.ts](SourceBranchProps.ts) | Props of `SourceBranch` |
| [SourceNode.tsx](SourceNode.tsx) | Box of one config: directory, file name and placement |
| [SourceNodeProps.ts](SourceNodeProps.ts) | Props of `SourceNode` |
