# yaml

## Overview

Splitting YAML text into lines of tokens with their nesting depth, for showing config files as they are written, and
the YAML syntax of scalars that typed values are read with.

## Components

| Component | Responsibility |
|-----------|----------------|
| [splitYamlLines.ts](splitYamlLines.ts) | Lines with their depth and tokens |
| [YamlLine.ts](YamlLine.ts) | Line number, depth and tokens |
| [YamlToken.ts](YamlToken.ts) | Keys, punctuation, scalars by kind, comments and whitespace |
| [yamlScalars.ts](yamlScalars.ts) | YAML 1.2 syntax of booleans, null and numbers |
