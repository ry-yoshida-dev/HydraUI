# src

## Overview

Sources of `@hydra-ui/core`; [index.ts](index.ts) is the public API.

## Components

| Component | Responsibility |
|-----------|----------------|
| [session](session/README.md) | Editing session of one config server |
| [transport](transport/README.md) | Channel to the server |
| [protocol](protocol/README.md) | Messages and their parsing |
| [content](content/README.md) | Keys of a config file and the unsaved changes to them |
| [docs](docs/README.md) | Explanations of the config files, split by the keys they explain |
| [references](references/README.md) | Configs a file refers to through its defaults list |
| [document](document/README.md) | Types of the composed config, its loaded configs and files |
| [files](files/README.md) | Config files as a tree of directories in use or not |
| [yaml](yaml/README.md) | YAML text split into lines for display |
| [interpolation](interpolation/README.md) | Interpolation expressions and their references |
| [values](values/README.md) | Arrow-key stepping of numbers |
| [json](json/README.md) | JSON value type and equality |
| [event](event/README.md) | Subscriptions |
