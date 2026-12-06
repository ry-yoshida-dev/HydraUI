# drafts

## Overview

Unsaved changes to the keys and references of a YAML file, checked as they are made, and the edits sent to the server
to save them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [FileDraft.ts](FileDraft.ts) | Unsaved changes to the keys and references, checked as they are made and against the file's edit scope, and what their edits cannot save |
| [DraftRefusal.ts](DraftRefusal.ts) | Error of a change a draft refuses, and why it refuses it |
| [FileEdit.ts](FileEdit.ts) | One edit sent to the server: set, add or remove a key, or a reference edit, and where an added key goes |
| [fileEditsBetween.ts](fileEditsBetween.ts) | Edits turning one set of a file's keys into another, keys and references alike |
| [keptKeys.ts](keptKeys.ts) | Keys a draft's edits leave in place, the others being removed and added again |
| [applyFileEdits.ts](applyFileEdits.ts) | Keys as the server leaves them after edits |
| [UnsavableChange.ts](UnsavableChange.ts) | Difference between a draft and what its edits save, and why |
| [unsavableChangesOf.ts](unsavableChangesOf.ts) | Finding those differences |
