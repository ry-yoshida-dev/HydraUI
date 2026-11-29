# test

## Overview

Unit tests of `@hydra-ui/core`, run with `node --test`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [configSession.test.ts](configSession.test.ts) | Composition, application, live mode, reconnection, stale answers, and file reads and edits |
| [serverMessageParser.test.ts](serverMessageParser.test.ts) | Parsing documents and files, and rejecting messages outside the protocol |
| [fileDraft.test.ts](fileDraft.test.ts) | Drafts of a file's keys, new keys, and reading values typed for a type |
| [values.test.ts](values.test.ts) | Number stepping and JSON equality |
| [fileTree.test.ts](fileTree.test.ts) | Arranging files into directories in use or not, and naming loaded configs |
| [yamlLines.test.ts](yamlLines.test.ts) | Splitting YAML into lines with depths and tokens |
| [dependencies.test.ts](dependencies.test.ts) | Grouping dependencies into one link per pair of configs |
| [structure.test.ts](structure.test.ts) | Group placement and interpolations |
| [support](support/README.md) | Fake transport and sample documents |
