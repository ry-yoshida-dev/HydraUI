# docs

## Overview

Explanations of a config file and its keys, written in Markdown beside the config, and the places the editor opens
them: under a key's row, beside the panel, in place of the keys, or in the lower half of the editor.

## Components

| Component | Responsibility |
|-----------|----------------|
| [DocPlacement.ts](DocPlacement.ts) | Where explanations open, chosen by the embedding application |
| [DocButton.tsx](DocButton.tsx) | Button opening the explanation of a key or the file |
| [TopicDoc.tsx](TopicDoc.tsx) | The explanation of the file or of one key, or a note that there is none |
| [DocTitle.tsx](DocTitle.tsx) | One-line name of an explanation for the head of a pane |
| [MarkdownView.tsx](MarkdownView.tsx) | Markdown shown as sanitized, formatted text |
| [DocDrawer.tsx](DocDrawer.tsx) | Pane opened beside the panel, over the application's view |
| [DocPage.tsx](DocPage.tsx) | Explanation shown in place of the keys, with a way back |
| [DocSplit.tsx](DocSplit.tsx) | Lower half of the editor following the key last focused |
