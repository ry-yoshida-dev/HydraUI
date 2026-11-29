# tests

## Overview

Tests of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [test_config_composer.py](test_config_composer.py) | Group overrides, nested groups, dropped and normalized edits, loaded configs and files in use, edited files, Hydra state isolation |
| [test_dependency_finder.py](test_dependency_finder.py) | Which file wrote a key, interpolations read across files, sections, structured configs and skipped references |
| [test_access_token.py](test_access_token.py) | Admitting only the exact token, and generating one |
| [test_file_change_watcher.py](test_file_change_watcher.py) | Reporting added, removed and edited files once, and not files noted as written |
| [test_config_directory.py](test_config_directory.py) | Listing, reading and writing YAML files, refusing traversal, links out, the `hydra` directory and other spellings |
| [test_file_content_cache.py](test_file_content_cache.py) | File contents loaded once, and again after the file changes |
| [test_override_formatter.py](test_override_formatter.py) | Values parse back unchanged through Hydra's override parser |
| [test_document_encoder.py](test_document_encoder.py) | Field types, enums, interpolations, missing values, loaded configs, files and dependencies |
| [test_json_converter.py](test_json_converter.py) | JSON values, non-finite floats, enums and other values |
| [test_yaml_content.py](test_yaml_content.py) | Entries of a YAML file, and edits keeping its comments, order and layout |
| [test_file_edit.py](test_file_edit.py) | Validation of keys and types of an edit |
| [test_request_decoder.py](test_request_decoder.py) | Request validation, read and edit requests included |
| [test_response_encoder.py](test_response_encoder.py) | Composed, applied, file and failed messages |
| [test_config_server.py](test_config_server.py) | End-to-end messages, file reads and edits, broadcast, change notices, rejection, token and origin checks |
| [test_example_config.py](test_example_config.py) | The example config: deep nesting, packaged groups, experiments, extended options and dependencies between files |
| [settings_schema](settings_schema) | Structured config the document encoder tests encode |
| [conf](conf) | Config directory used by the tests |
