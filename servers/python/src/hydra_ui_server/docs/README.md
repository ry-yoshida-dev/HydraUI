# docs

## Overview

Markdown files explaining the config files, read with the images they refer to embedded.

## Components

| Component | Responsibility |
|-----------|----------------|
| [docs_directory.py](docs_directory.py) | `DocsDirectory`: the Markdown file explaining each YAML file, refusing paths outside the directory |
| [image_embedder.py](image_embedder.py) | `ImageEmbedder`: replacing relative image paths with `data:` URLs |
