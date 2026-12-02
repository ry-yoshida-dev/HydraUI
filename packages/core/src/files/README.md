# files

## Overview

The YAML files of the config directory as a tree, with whether the composition uses each entry.

## Components

| Component | Responsibility |
|-----------|----------------|
| [FileTreeNode.ts](FileTreeNode.ts) | Directory or file of the tree |
| [buildFileTree.ts](buildFileTree.ts) | Arranging file paths into directories, marking the ones in use |
| [compareNames.ts](compareNames.ts) | One order for every list of files and folders |
