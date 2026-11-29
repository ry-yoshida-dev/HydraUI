# test

## Overview

Unit tests of `@hydra-ui/core`, run with `node --test`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [configSession.test.ts](configSession.test.ts) | Composition, application, live mode, reconnection, stale answers and file reads |
| [serverMessageParser.test.ts](serverMessageParser.test.ts) | Parsing documents and rejecting messages outside the protocol |
| [values.test.ts](values.test.ts) | Value text, number stepping, JSON equality and selection differences |
| [fileTree.test.ts](fileTree.test.ts) | Arranging files into directories in use or not, and naming loaded configs |
| [yamlLines.test.ts](yamlLines.test.ts) | Splitting YAML into lines with depths and tokens |
| [flattenSections.test.ts](flattenSections.test.ts) | Listing the sections of the config tree |
| [dependencies.test.ts](dependencies.test.ts) | Grouping dependencies into one link per pair of configs |
| [structure.test.ts](structure.test.ts) | Group placement, filtering, document differences, interpolations and overrides |
| [support](support) | Fake transport and sample documents |
