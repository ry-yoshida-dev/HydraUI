# tests

## Overview

End-to-end tests of the demo page, run with `playwright test`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [valueEditing.spec.ts](valueEditing.spec.ts) | Saving an edited value to its file, and undoing and redoing it with the buttons and the keyboard |
| [defaultsList.spec.ts](defaultsList.spec.ts) | Picking another option in the defaults list, saving it and composing again |
| [outsideChange.spec.ts](outsideChange.spec.ts) | The notice of a file changed outside the page, and reloading it |
| [support](support/README.md) | Serving a copy of the example config for each test |
