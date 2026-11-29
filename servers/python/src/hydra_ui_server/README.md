# hydra_ui_server

## Overview

Package of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [config_server.py](config_server.py) | `ConfigServer`: WebSocket server composing selections and reading and editing config files |
| [json_value.py](json_value.py) | JSON value type |
| [json_converter.py](json_converter.py) | Converting loaded config values into JSON values |
| [raw_content.py](raw_content.py) | Content of a config as written, before resolution |
| [access](access) | Token a client must present to connect |
| [composition](composition) | Turning selections into Hydra overrides and composed configs |
| [directory](directory) | Listing, reading and writing the YAML files of the config directory |
| [editing](editing) | Keys of a YAML file and edits saved back to it |
| [docs](docs) | Markdown files explaining the config files |
| [document](document) | Encoding compositions into the documents the browser shows |
| [protocol](protocol) | Request decoding and response encoding |
