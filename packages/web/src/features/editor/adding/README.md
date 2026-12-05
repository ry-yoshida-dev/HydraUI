# adding

## Overview

Adding a key at the end of a level: a new key, or a reference to a file of a folder, with the config it would give.

## Components

| Component | Responsibility |
|-----------|----------------|
| [AddEntrySlot.tsx](AddEntrySlot.tsx) | Last row of a level: the button adding a key, or the form in its place |
| [AddEntrySlotProps.ts](AddEntrySlotProps.ts) | Props of `AddEntrySlot` |
| [AddEntryForm.tsx](AddEntryForm.tsx) | Form adding a key at the end of a level, a new key or a reference, with the reason a key is refused |
| [AddEntryFormProps.ts](AddEntryFormProps.ts) | Props of `AddEntryForm` |
| [NewKeyFields.tsx](NewKeyFields.tsx) | Name, value and type of a new key |
| [NewKeyFieldsProps.ts](NewKeyFieldsProps.ts) | Props of `NewKeyFields` |
| [ReferenceFields.tsx](ReferenceFields.tsx) | Folder, file and destination of a new reference, with the config it would give |
| [ReferenceFieldsProps.ts](ReferenceFieldsProps.ts) | Props of `ReferenceFields` |
| [ReferenceResult.tsx](ReferenceResult.tsx) | The config a new reference would give, shown while it is added |
| [ReferenceResultProps.ts](ReferenceResultProps.ts) | Props of `ReferenceResult` |
