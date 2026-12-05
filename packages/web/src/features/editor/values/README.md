# values

## Overview

The value of a key in its row: the control editing it, its type, and the mark telling what became of it once the
config was composed.

## Components

| Component | Responsibility |
|-----------|----------------|
| [EntryValueControl.tsx](EntryValueControl.tsx) | Control chosen by the type of a value |
| [EntryValueControlProps.ts](EntryValueControlProps.ts) | Props of `EntryValueControl` |
| [EntryTextInput.tsx](EntryTextInput.tsx) | Text box for numbers, strings and keys holding no value, whose text takes the type it reads as |
| [EntryTextInputProps.ts](EntryTextInputProps.ts) | Props of `EntryTextInput` |
| [ListEntryInput.tsx](ListEntryInput.tsx) | Items of a list as chips |
| [ListEntryInputProps.ts](ListEntryInputProps.ts) | Props of `ListEntryInput` |
| [EntryTypeButton.tsx](EntryTypeButton.tsx) | Type of a value in words, opening the menu changing it with what the value would become |
| [EntryTypeButtonProps.ts](EntryTypeButtonProps.ts) | Props of `EntryTypeButton` |
| [FinalValueMark.tsx](FinalValueMark.tsx) | Mark of a value overridden, unresolved, missing or resolved, opening its details |
| [FinalValueMarkProps.ts](FinalValueMarkProps.ts) | Props of `FinalValueMark` |
