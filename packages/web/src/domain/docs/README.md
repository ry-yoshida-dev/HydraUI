# docs

## Overview

Explanations of config files shown beside their keys: what one is about, where it opens, and its Markdown as HTML.

## Components

| Component | Responsibility |
|-----------|----------------|
| [DocTopic.ts](DocTopic.ts) | What an explanation is about: the file or one of its keys |
| [DocPlacement.ts](DocPlacement.ts) | Where explanations open, chosen by the embedding application |
| [isSameTopic.ts](isSameTopic.ts) | Whether two topics are the same explanation |
| [docKeysOf.ts](docKeysOf.ts) | Keys an explanation's headings can name |
| [docKeyOf.ts](docKeyOf.ts) | Key a key of a level is explained under |
| [referenceDocKeyOf.ts](referenceDocKeyOf.ts) | Key a reference is explained under: as written, or its identity |
| [topicIdOf.ts](topicIdOf.ts) | Text naming a topic, such as to find the button opening it |
| [markdownToHtml.ts](markdownToHtml.ts) | Markdown with tables and task lists converted into HTML, before sanitizing |
| [sanitizeDocHtml.ts](sanitizeDocHtml.ts) | Keeping only the text, embedded pictures and web links of an explanation's HTML |
| [docUrls.ts](docUrls.ts) | Which links and images of an explanation are kept |
| [isSameTopic.test.ts](isSameTopic.test.ts), [topicIdOf.test.ts](topicIdOf.test.ts), [docKeysOf.test.ts](docKeysOf.test.ts), [docKeyOf.test.ts](docKeyOf.test.ts), [referenceDocKeyOf.test.ts](referenceDocKeyOf.test.ts), [markdownToHtml.test.ts](markdownToHtml.test.ts), [sanitizeDocHtml.test.ts](sanitizeDocHtml.test.ts), [sanitizeDocHtml.dom.test.ts](sanitizeDocHtml.dom.test.ts), [docUrls.test.ts](docUrls.test.ts) | Tests |
