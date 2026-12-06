# docs

## Overview

Explanations of the YAML files, written in Markdown beside the config, split into the part about each file and the
parts about its keys.

## Components

| Component | Responsibility |
|-----------|----------------|
| [FileDoc.ts](FileDoc.ts) | Explanation of a file: the part about the file, the part about each key, and parts repeating a key |
| [DocSection.ts](DocSection.ts) | Part about one key: its key, title and Markdown |
| [parseFileDoc.ts](parseFileDoc.ts) | Splitting an explanation by the headings naming keys |
| [unmatchedDocSections.ts](unmatchedDocSections.ts) | Parts whose headings name no key of the file |
