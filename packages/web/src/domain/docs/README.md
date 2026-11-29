# docs

## Overview

Explanations of config files shown beside their keys: what one is about, and its Markdown as HTML.

## Components

| Component | Responsibility |
|-----------|----------------|
| [DocTopic.ts](DocTopic.ts) | What an explanation is about: the file or one of its keys |
| [isSameTopic.ts](isSameTopic.ts) | Whether two topics are the same explanation |
| [markdownToHtml.ts](markdownToHtml.ts) | Markdown with tables converted into HTML, before sanitizing |
