# hydra_ui_server

## Overview

Package of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [config_server.py](config_server.py) | `ConfigServer`: WebSocket server composing the config and reading and editing its files |
| [py.typed](py.typed) | Marks the package as typed for type checkers |
| [access](access) | Token a client must present to connect |
| [composition](composition) | Composing the config with Hydra, with its groups, loaded configs and dependencies |
| [content](content) | JSON values, configs as written, and the keys Hydra reserves |
| [directory](directory) | Listing, reading and writing the YAML files of the config directory |
| [editing](editing) | Keys of a YAML file and edits saved back to it |
| [explanations](explanations) | Markdown files explaining the config files |
| [document](document) | Encoding compositions into the documents the browser shows |
| [protocol](protocol) | Request decoding and response encoding |
| [serving](serving) | Connected clients, the watch of the config directory, saves of edits and the `file` messages |
