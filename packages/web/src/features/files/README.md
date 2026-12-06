# files

## Overview

Tree of the YAML files in the config directory, telling the files the current config uses from the ones it does not.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileTree.tsx](ConfigFileTree.tsx) | The tree, folded by directory, moved through with the arrow keys |
| [ConfigFileTreeProps.ts](ConfigFileTreeProps.ts) | Props of `ConfigFileTree` |
| [FileTreeRow.tsx](FileTreeRow.tsx) | Row of one file or directory |
| [FileTreeRowProps.ts](FileTreeRowProps.ts) | Props of `FileTreeRow` |
