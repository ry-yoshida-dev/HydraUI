# docs

## Overview

Explanations of a config file and its keys, written in Markdown beside the config, and the places the editor opens
them: under a key's row, beside the panel, in place of the keys, or in the lower half of the editor.

## Components

| Component | Responsibility |
|-----------|----------------|
| [DocButton.tsx](DocButton.tsx) | Button opening the explanation of a key or the file |
| [DocButtonProps.ts](DocButtonProps.ts) | Props of `DocButton` |
| [TopicDocButton.tsx](TopicDocButton.tsx) | Button opening a topic of the file shown, marked while it is open |
| [TopicDocButtonProps.ts](TopicDocButtonProps.ts) | Props of `TopicDocButton` |
| [TopicDoc.tsx](TopicDoc.tsx) | The explanation of the file or of one key, or a note that there is none |
| [TopicDocProps.ts](TopicDocProps.ts) | Props of `TopicDoc` |
| [DocTitle.tsx](DocTitle.tsx) | One-line name of an explanation for the head of a pane |
| [DocTitleProps.ts](DocTitleProps.ts) | Props of `DocTitle` |
| [MarkdownView.tsx](MarkdownView.tsx) | Markdown shown as sanitized, formatted text |
| [MarkdownViewProps.ts](MarkdownViewProps.ts) | Props of `MarkdownView` |
| [InlineDoc.tsx](InlineDoc.tsx) | Explanation opened under a key's row or at the top of the keys |
| [InlineDocProps.ts](InlineDocProps.ts) | Props of `InlineDoc` |
| [DocPane.tsx](DocPane.tsx) | The explanation shown outside the keys, in the split pane or the drawer |
| [DocPaneProps.ts](DocPaneProps.ts) | Props of `DocPane` |
| [DocDrawer.tsx](DocDrawer.tsx) | Pane opened beside the panel, over the application's view |
| [DocDrawerProps.ts](DocDrawerProps.ts) | Props of `DocDrawer` |
| [DocPage.tsx](DocPage.tsx) | Explanation shown in place of the keys, with a way back |
| [DocPageProps.ts](DocPageProps.ts) | Props of `DocPage` |
| [DocSplit.tsx](DocSplit.tsx) | Lower half of the editor following the key last focused |
| [DocSplitProps.ts](DocSplitProps.ts) | Props of `DocSplit` |
