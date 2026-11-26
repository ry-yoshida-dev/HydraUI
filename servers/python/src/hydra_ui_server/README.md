# hydra_ui_server

## Overview

Package of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [config_server.py](config_server.py) | `ConfigServer`: WebSocket server composing and applying selections |
| [applied_config.py](applied_config.py) | `AppliedConfig` handed to the application |
| [json_value.py](json_value.py) | JSON value type |
| [composition](composition) | Turning selections into Hydra overrides and composed configs |
| [directory](directory) | Listing, reading and writing the YAML files of the config directory |
| [editing](editing) | Keys of a YAML file and edits saved back to it |
| [document](document) | Encoding compositions into the documents the browser shows |
| [protocol](protocol) | Request decoding and response encoding |
