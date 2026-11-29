# files

## Overview

Tree of the YAML files in the config directory, telling the files the current config uses from the ones it does not.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileTree.tsx](ConfigFileTree.tsx) | The tree, folded by directory |
| [ConfigFileTreeProps.ts](ConfigFileTreeProps.ts) | Props of `ConfigFileTree` |
| [FileTreeBranch.tsx](FileTreeBranch.tsx) | Row of a file or directory, with a directory's entries below it |
| [FileTreeBranchProps.ts](FileTreeBranchProps.ts) | Props of `FileTreeBranch` |
