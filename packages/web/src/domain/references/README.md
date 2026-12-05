# references

## Overview

References of a file's defaults list: what a new one would give, shown while it is being added, and opening the file
one names.

## Components

| Component | Responsibility |
|-----------|----------------|
| [referenceResultOf.ts](referenceResultOf.ts) | Lines of the config a new reference would give, around the keys it writes |
| [ReferenceResultInput.ts](ReferenceResultInput.ts) | The reference and what it is placed among |
| [ReferenceResultLine.ts](ReferenceResultLine.ts) | One line of that config |
| [filePackageOf.ts](filePackageOf.ts) | Where a file is merged in the config as composed |
| [ReferenceOpening.ts](ReferenceOpening.ts) | Opening the file a reference names, or why it cannot be |
| [referenceOpeningOf.ts](referenceOpeningOf.ts) | How the file a reference names opens from its row, or why it cannot |
| [destinationOf.ts](destinationOf.ts) | Where a new reference writes its config: under a key, into the file, or at the top |
| [referenceResultOf.test.ts](referenceResultOf.test.ts), [filePackageOf.test.ts](filePackageOf.test.ts), [referenceOpeningOf.test.ts](referenceOpeningOf.test.ts), [destinationOf.test.ts](destinationOf.test.ts) | Tests |
