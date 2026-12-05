# notices

## Overview

What the editor tells over its keys: a failed save, a change made somewhere else, and the dialog asking before checked
keys are deleted.

## Components

| Component | Responsibility |
|-----------|----------------|
| [SaveFailureNotice.tsx](SaveFailureNotice.tsx) | Notice of a failed save, with trying again or discarding |
| [SaveFailureNoticeProps.ts](SaveFailureNoticeProps.ts) | Props of `SaveFailureNotice` |
| [OutsideChangeNotice.tsx](OutsideChangeNotice.tsx) | Notice of a change made somewhere else, with the changed lines when changes are waiting to be saved |
| [OutsideChangeNoticeProps.ts](OutsideChangeNoticeProps.ts) | Props of `OutsideChangeNotice` |
| [DeleteConfirmation.tsx](DeleteConfirmation.tsx) | Dialog asking before checked keys are deleted |
| [DeleteConfirmationProps.ts](DeleteConfirmationProps.ts) | Props of `DeleteConfirmation` |
