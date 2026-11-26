# source

## Overview

A config file shown as it is written.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigFileView.tsx](ConfigFileView.tsx) | Path, use and YAML of one file, with loading, empty and error states |
| [ConfigFileViewProps.ts](ConfigFileViewProps.ts) | Props of `ConfigFileView` |
| [YamlLines.tsx](YamlLines.tsx) | YAML with line numbers, nesting guides and token colors |
| [YamlLinesProps.ts](YamlLinesProps.ts) | Props of `YamlLines` |
| [FileText.ts](FileText.ts) | Progress of reading a file's text |
