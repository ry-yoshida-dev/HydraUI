# state

## Overview

State kept outside React across the files an editor shows: the changes of each file still to be saved, their saving,
and where saves are reported to be undone.

## Components

| Component | Responsibility |
|-----------|----------------|
| [FileSaver.ts](FileSaver.ts) | Saving each change to its file as it is made, one save per file at a time, whichever file is shown |
| [FileSaveState.ts](FileSaveState.ts) | Changes of one file not saved yet, and the progress of saving them |
| [SaveProgress.ts](SaveProgress.ts) | Nothing to save, saving, saved, or failed |
| [SaveTarget.ts](SaveTarget.ts) | What the saver needs of a session |
| [DraftChange.ts](DraftChange.ts) | One change to the keys of a file |
| [EditRecorder.ts](EditRecorder.ts) | Where a part reports its saves to be undone |
| [draftOf.ts](draftOf.ts) | Keys of a file with changes made on top, and telling a refused change from a fault |
| [FileSaver.test.ts](FileSaver.test.ts) | Tests |
