# files

## Overview

Paths of config files, the progress of reading a file and taking up its answers, what became of a file changed
elsewhere, and the lines changed between two versions of one.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ReadProgress.ts](ReadProgress.ts) | Progress of reading a file's content or text |
| [FilePathParts.ts](FilePathParts.ts) | Folder and name of a file path |
| [splitFilePath.ts](splitFilePath.ts) | Splitting a path into its folder and name |
| [splitFilePath.test.ts](splitFilePath.test.ts) | Tests |
| [diffLines.ts](diffLines.ts) | Lines removed and added between two versions of a file |
| [diffLines.test.ts](diffLines.test.ts) | Tests of the line difference |
| [LineChange.ts](LineChange.ts) | One removed or added line |
| [OutsideChange.ts](OutsideChange.ts) | What became of a file changed elsewhere |
| [FileReadOutcome.ts](FileReadOutcome.ts) | A read of a file ending with its content or an error |
| [outsideChangeOf.ts](outsideChangeOf.ts) | What became of a file shown, told by reading it again |
| [FoundOutsideChange.ts](FoundOutsideChange.ts) | A change found, tied to the revision it was compared with |
| [shownOutsideChangeOf.ts](shownOutsideChangeOf.ts) | The change found of the content shown now |
| [FileRead.ts](FileRead.ts) | The progress of reading one file, tied to its path |
| [FileReadAnswer.ts](FileReadAnswer.ts) | A read that answered, and how it may be taken up |
| [answeredReadOf.ts](answeredReadOf.ts) | The read shown once a read answers, dropping stale answers |
| [replacedReadOf.ts](replacedReadOf.ts) | The read shown once the server answers with content, such as a save |
| [outsideChangeOf.test.ts](outsideChangeOf.test.ts), [shownOutsideChangeOf.test.ts](shownOutsideChangeOf.test.ts), [answeredReadOf.test.ts](answeredReadOf.test.ts), [replacedReadOf.test.ts](replacedReadOf.test.ts) | Tests |
