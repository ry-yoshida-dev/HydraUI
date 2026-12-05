# state

## Overview

State shared across a part: kept outside React across the files an editor shows, the changes of each file still to be
saved, their saving and where saves are reported to be undone; and the text of the part, read by the controls inside it.

## Components

| Component | Responsibility |
|-----------|----------------|
| [FileSaver.ts](FileSaver.ts) | Saving each change to its file as it is made, one save per file at a time, whichever file is shown |
| [FileSaveState.ts](FileSaveState.ts) | Changes of one file not saved yet, and the progress of saving them |
| [SaveProgress.ts](SaveProgress.ts) | Nothing to save, saving, saved, or failed |
| [SaveTarget.ts](SaveTarget.ts) | What the saver needs of a session |
| [DraftChange.ts](DraftChange.ts) | One change to the keys of a file |
| [DraftChangeHandler.ts](DraftChangeHandler.ts) | Making a change, told why the file refuses it |
| [EditRecorder.ts](EditRecorder.ts) | Where a part reports its saves to be undone |
| [draftOf.ts](draftOf.ts) | Keys of a file with changes made on top, and telling a refused change from a fault |
| [LabelsContext.ts](LabelsContext.ts) | Text of the part being drawn, provided by each part |
| [useLabels.ts](useLabels.ts) | Reading the text of the part a control is drawn in |
| [FileSaver.test.ts](FileSaver.test.ts) | Tests |
