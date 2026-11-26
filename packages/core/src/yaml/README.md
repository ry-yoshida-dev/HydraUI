# yaml

## Overview

Splitting YAML text into lines of tokens with their nesting depth, for showing config files as they are written.

## Components

| Component | Responsibility |
|-----------|----------------|
| [splitYamlLines.ts](splitYamlLines.ts) | Lines with their depth and tokens |
| [YamlLine.ts](YamlLine.ts) | Line number, depth and tokens |
| [YamlToken.ts](YamlToken.ts) | Keys, punctuation, scalars by kind, comments and whitespace |
