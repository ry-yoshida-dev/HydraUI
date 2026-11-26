# src

## Overview

Sources of `@hydra-ui/core`; [index.ts](index.ts) is the public API.

## Components

| Component | Responsibility |
|-----------|----------------|
| [session](session) | Editing session of one config server |
| [transport](transport) | Channel to the server |
| [protocol](protocol) | Messages and their parsing |
| [content](content) | Keys of a config file and the unsaved changes to them |
| [document](document) | Types of the composed config, its loaded configs and files |
| [files](files) | Config files as a tree of directories in use or not |
| [yaml](yaml) | YAML text split into lines for display |
| [interpolation](interpolation) | Interpolation expressions and their references |
| [overrides](overrides) | Command line overrides |
| [values](values) | Reading and writing values typed into fields |
| [json](json) | JSON value type and equality |
| [event](event) | Subscriptions |
