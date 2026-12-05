# deletion

## Overview

Rows of a level checked for deletion, and how the dialog asking about them names them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [CheckedEntry.ts](CheckedEntry.ts) | A key or a reference checked for deletion |
| [CheckedName.ts](CheckedName.ts) | A checked row as the deletion dialog names it |
| [isCheckPresent.ts](isCheckPresent.ts) | Whether a checked row is still in the level shown |
| [checkedNameOf.ts](checkedNameOf.ts) | Naming a checked row for the deletion dialog |
| [withoutChecked.ts](withoutChecked.ts) | Keys of a file with the checked rows deleted |
| [isCheckPresent.test.ts](isCheckPresent.test.ts), [checkedNameOf.test.ts](checkedNameOf.test.ts), [withoutChecked.test.ts](withoutChecked.test.ts) | Tests |
