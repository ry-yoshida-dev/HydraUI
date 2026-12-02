# explanations

## Overview

Markdown files explaining the config files, read with the images they refer to embedded.

## Components

| Component | Responsibility |
|-----------|----------------|
| [markdown_directory.py](markdown_directory.py) | `MarkdownDirectory`: the Markdown file explaining each YAML file, refusing paths outside the directory and read again only after it or its images change |
| [image_embedder.py](image_embedder.py) | `ImageEmbedder`: replacing relative image paths with `data:` URLs, outside code |
| [embedded_markdown.py](embedded_markdown.py) | Markdown with its images embedded, and the image files it was made from |
