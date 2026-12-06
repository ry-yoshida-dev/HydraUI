# history

## Overview

Saves of the panel that can be undone and made again, whichever file they changed.

## Components

| Component | Responsibility |
|-----------|----------------|
| [EditHistory.ts](EditHistory.ts) | Steps to undo and to redo, and the revision each file was left at |
| [EditStep.ts](EditStep.ts) | One save: the keys of the file before and after it |
| [EditSummary.ts](EditSummary.ts) | What a save changed, to name it |
| [summarizeEdits.ts](summarizeEdits.ts) | Naming the change a save made |
| [formatEditSummary.ts](formatEditSummary.ts) | Writing a change out in the words of a language |
| [EditSummaryWords.ts](EditSummaryWords.ts) | Words of a language naming changes |
| [HistoryProblem.ts](HistoryProblem.ts) | Why an undo or redo stopped |
| [historyProblemTextOf.ts](historyProblemTextOf.ts) | Why an undo or redo stopped, in words |
| [EditHistory.test.ts](EditHistory.test.ts), [summarizeEdits.test.ts](summarizeEdits.test.ts), [formatEditSummary.test.ts](formatEditSummary.test.ts), [historyProblemTextOf.test.ts](historyProblemTextOf.test.ts) | Tests |
