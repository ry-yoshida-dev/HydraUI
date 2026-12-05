# header

## Overview

Head of the editor: the name of the file or key shown, the ways back, how saving goes, deleting checked keys, and the
switch between the form and the YAML.

## Components

| Component | Responsibility |
|-----------|----------------|
| [EditorHeader.tsx](EditorHeader.tsx) | File or key name, going back to any level above or to the file a reference was opened from, saving progress, deleting checked keys, form or YAML |
| [EditorHeaderProps.ts](EditorHeaderProps.ts) | Props of `EditorHeader` |
| [SaveStatus.tsx](SaveStatus.tsx) | Mark beside the file's name telling how saving goes |
| [SaveStatusProps.ts](SaveStatusProps.ts) | Props of `SaveStatus` |
