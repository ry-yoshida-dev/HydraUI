# hydra_ui_server

## Overview

Package of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [config_server.py](config_server.py) | `ConfigServer`: WebSocket server composing selections and reading and editing config files |
| [json_value.py](json_value.py) | JSON value type |
| [json_converter.py](json_converter.py) | Converting loaded config values into JSON values |
| [raw_content.py](raw_content.py) | `raw_content_of`: content of a config as written, before resolution |
| [file_stamp.py](file_stamp.py) | Modification time and size of a file, telling whether it changed |
| [hydra_keys.py](hydra_keys.py) | Keys Hydra gives a meaning of its own, such as `defaults` |
| [access](access) | Token a client must present to connect |
| [composition](composition) | Turning selections into Hydra overrides and composed configs |
| [directory](directory) | Listing, reading and writing the YAML files of the config directory |
| [editing](editing) | Keys of a YAML file and edits saved back to it |
| [explanations](explanations) | Markdown files explaining the config files |
| [document](document) | Encoding compositions into the documents the browser shows |
| [protocol](protocol) | Request decoding and response encoding |
