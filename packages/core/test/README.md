# test

## Overview

Unit tests of `@hydra-ui/core`, run with `node --test`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [configSession.test.ts](configSession.test.ts) | Composition, reconnection, stale answers, protocol problems, file reads and edits, and save listeners |
| [serverMessageParser.test.ts](serverMessageParser.test.ts) | Parsing documents, files and the layouts of their keys, and rejecting messages outside the protocol |
| [fileDraft.test.ts](fileDraft.test.ts) | Drafts of a file's keys, new keys, keys put back as they were, changes edits cannot save, and reading values typed for a type |
| [defaultsEntry.test.ts](defaultsEntry.test.ts) | Reading the keys of defaults entries as the server does, from the cases in `spec/fixtures` |
| [fileEditsBetween.test.ts](fileEditsBetween.test.ts) | Edits between two sets of keys and their order |
| [references.test.ts](references.test.ts) | References of a defaults list, what its `defaults` key holds, where references place configs, folders and option files, drafts of references and their edits |
| [parseFileDoc.test.ts](parseFileDoc.test.ts) | Splitting explanations by headings, fences and parts naming no key |
| [webSocketTransport.test.ts](webSocketTransport.test.ts) | Connecting, reconnecting with backoff, unreadable messages, and URLs and tokens |
| [values.test.ts](values.test.ts) | Number stepping, refusing non-finite numbers, and JSON equality |
| [fileTree.test.ts](fileTree.test.ts) | Arranging files into directories in use or not, and naming loaded configs |
| [yamlLines.test.ts](yamlLines.test.ts) | Splitting YAML into lines with depths and tokens |
| [dependencies.test.ts](dependencies.test.ts) | Grouping dependencies into one link per pair of configs |
| [typeChange.test.ts](typeChange.test.ts) | Text values are edited as, changing the type of a value, and telling interpolations and `???` |
| [finalValues.test.ts](finalValues.test.ts) | Final values of a file's keys and files loaded more than once |
| [support](support/README.md) | Fake transport and sample documents |
