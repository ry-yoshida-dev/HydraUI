# entries

## Overview

Values of a config file's keys written as the editor shows them, and the types they can be changed to.

## Components

| Component | Responsibility |
|-----------|----------------|
| [entryTextOf.ts](entryTextOf.ts) | Text the box of a key shows, nothing for null and `???` |
| [readEntryText.ts](readEntryText.ts) | What the text left in a key's box saves |
| [EntryTextReading.ts](EntryTextReading.ts) | Nothing, a value of a type, or text not of the key's type |
| [freeEntryTypeOf.ts](freeEntryTypeOf.ts) | Type of text typed for a key holding no value |
| [entryTextCommitOf.ts](entryTextCommitOf.ts) | What leaving a key's box does with its text |
| [EntryTextCommit.ts](EntryTextCommit.ts) | Showing the value again, keeping it, or changing it |
| [entryStepOf.ts](entryStepOf.ts) | The number an arrow key steps a key's box to |
| [EntryStep.ts](EntryStep.ts) | A number stepped to, with its type and text |
| [entryTypeCellOf.ts](entryTypeCellOf.ts) | What the type column of a key shows |
| [EntryTypeCell.ts](EntryTypeCell.ts) | A type, or no type for interpolations, `???` and values the form cannot edit |
| [typeChoicesOf.ts](typeChoicesOf.ts) | Types a value can be changed to, each with the value it would hold |
| [TypeChoice.ts](TypeChoice.ts) | The current type, one the value can become, or one it cannot |
| [typePreviewOf.ts](typePreviewOf.ts) | A value a type change would give, as the type menu previews it |
| [typeChoiceItemOf.ts](typeChoiceItemOf.ts) | A type of the type menu in words, with its preview or why it cannot be chosen |
| [TypeChoiceItem.ts](TypeChoiceItem.ts) | One type of the type menu in words |
| [noTypeReasonOf.ts](noTypeReasonOf.ts) | Why a value has no type that can be changed |
| [shownValueOf.ts](shownValueOf.ts) | Final values as the mark beside a key tells them |
| [shownJsonOf.ts](shownJsonOf.ts) | Written values as the mark beside a key tells them |
| [moveListItem.ts](moveListItem.ts) | Items of a list with one moved to another place |
| [inlineValueOf.ts](inlineValueOf.ts) | A value on one line, a list in brackets |
| [describeValue.ts](describeValue.ts) | Inline text of a value the form cannot edit |
| [NewEntryType.ts](NewEntryType.ts) | Type of a key being added: a value's, or a key holding keys |
| [NewKeyInput.ts](NewKeyInput.ts) | What was typed and chosen for a new key |
| [newEntryTypeOf.ts](newEntryTypeOf.ts) | Type a new key is added with |
| [fitsNewEntryType.ts](fitsNewEntryType.ts) | Whether the value typed for a new key fits a type |
| [newEntryOf.ts](newEntryOf.ts) | The key the form adds, or why it cannot |
| [NewEntryReading.ts](NewEntryReading.ts) | A key to add, a problem with its name, or a value not of its type |
| [describeValue.test.ts](describeValue.test.ts), [entryStepOf.test.ts](entryStepOf.test.ts), [entryTextCommitOf.test.ts](entryTextCommitOf.test.ts), [entryTextOf.test.ts](entryTextOf.test.ts), [entryTypeCellOf.test.ts](entryTypeCellOf.test.ts), [fitsNewEntryType.test.ts](fitsNewEntryType.test.ts), [freeEntryTypeOf.test.ts](freeEntryTypeOf.test.ts), [inlineValueOf.test.ts](inlineValueOf.test.ts), [moveListItem.test.ts](moveListItem.test.ts), [newEntryOf.test.ts](newEntryOf.test.ts), [newEntryTypeOf.test.ts](newEntryTypeOf.test.ts), [readEntryText.test.ts](readEntryText.test.ts), [shownJsonOf.test.ts](shownJsonOf.test.ts), [shownValueOf.test.ts](shownValueOf.test.ts), [typeChoiceItemOf.test.ts](typeChoiceItemOf.test.ts), [typeChoicesOf.test.ts](typeChoicesOf.test.ts), [typePreviewOf.test.ts](typePreviewOf.test.ts) | Tests |
