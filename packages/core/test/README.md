# test

## Overview

Unit tests of `@hydra-ui/core`, run with `node --test`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [configSession.test.ts](configSession.test.ts) | Composition, failed greetings, reconnection, stale answers, protocol problems, file reads and edits and why they fail, and save listeners |
| [serverMessageParser.test.ts](serverMessageParser.test.ts) | Parsing documents, files and the layouts of their keys, failures, and rejecting messages outside the protocol |
| [jsonReader.test.ts](jsonReader.test.ts) | Reading typed members of a message and naming the one out of type |
| [webSocketTransport.test.ts](webSocketTransport.test.ts) | Connecting, reconnecting with backoff, stale sockets, unreadable messages, and URLs and tokens |
| [listenerSet.test.ts](listenerSet.test.ts) | Notifying listeners in order and reporting what they throw |
| [fileDraft.test.ts](fileDraft.test.ts) | Drafts of a file's keys, new keys, keys put back as they were, changes edits cannot save, and the edit scope |
| [fileEditsBetween.test.ts](fileEditsBetween.test.ts) | Edits between two sets of keys, their order, and the keys that stay in place |
| [keyChecks.test.ts](keyChecks.test.ts) | Checks of new keys |
| [entryValues.test.ts](entryValues.test.ts) | Reading, guessing the type of, writing, converting and stepping values typed for a key |
| [defaultsEntry.test.ts](defaultsEntry.test.ts) | Reading the keys of defaults entries as the server does, from the cases in `spec/fixtures` |
| [references.test.ts](references.test.ts) | References of a defaults list, what its `defaults` key holds, where references place configs, folders and option files, drafts of references, why they are refused, and their edits |
| [parseFileDoc.test.ts](parseFileDoc.test.ts) | Splitting explanations by headings, fences, repeated keys and parts naming no key |
| [fileTree.test.ts](fileTree.test.ts) | Arranging files into directories in use or not |
| [labelSource.test.ts](labelSource.test.ts) | Naming loaded configs |
| [dependencies.test.ts](dependencies.test.ts) | Grouping dependencies into one link per pair of configs |
| [finalValues.test.ts](finalValues.test.ts) | Final values of a file's keys and files loaded more than once |
| [yaml.test.ts](yaml.test.ts) | Splitting YAML into lines with depths and tokens, quoted scalars, and telling interpolations and `???` |
| [json.test.ts](json.test.ts) | JSON equality and finite numbers |
| [support](support/README.md) | Fake transport and sample documents |
