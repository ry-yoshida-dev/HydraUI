# tests

## Overview

Tests of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [test_config_composer.py](test_config_composer.py) | Group overrides, nested groups, dropped and normalized edits, loaded configs and files in use, Hydra state isolation |
| [test_config_directory.py](test_config_directory.py) | Listing and reading YAML files, refusing paths outside them |
| [test_override_formatter.py](test_override_formatter.py) | Values parse back unchanged through Hydra's override parser |
| [test_document_encoder.py](test_document_encoder.py) | Field types, enums, interpolations, missing values, loaded configs, files and dependencies |
| [test_request_decoder.py](test_request_decoder.py) | Request validation, read requests included |
| [test_config_server.py](test_config_server.py) | End-to-end messages, file reads, broadcast, rejection and origin checks |
| [test_example_config.py](test_example_config.py) | The example config: deep nesting, packaged groups, experiments, extended options and dependencies between files |
| [conf](conf) | Config directory used by the tests |
