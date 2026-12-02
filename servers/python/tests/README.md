# tests

## Overview

Tests of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [test_config_composer.py](test_config_composer.py) | Group overrides, nested groups, dropped and normalized edits, loaded configs and files in use, edited files, Hydra state isolation |
| [test_dependency_finder.py](test_dependency_finder.py) | Which file wrote a key, interpolations read across files, sections, structured configs and skipped references |
| [test_key_writers.py](test_key_writers.py) | Writers of values, of values inside lists and of sections |
| [test_access_token.py](test_access_token.py) | Admitting only the exact token, and generating one |
| [test_file_change_watcher.py](test_file_change_watcher.py) | Reporting added, removed and edited files once, and not files noted as written |
| [test_config_directory.py](test_config_directory.py) | Listing, reading and writing YAML files, refusing traversal, links out, the `hydra` directory and other spellings |
| [test_file_content_cache.py](test_file_content_cache.py) | File contents loaded once, and again after the file changes |
| [test_override_formatter.py](test_override_formatter.py) | Values parse back unchanged through Hydra's override parser |
| [test_document_encoder.py](test_document_encoder.py) | Field types, enums, interpolations, missing values, loaded configs, files and dependencies |
| [test_json_converter.py](test_json_converter.py) | JSON values, non-finite floats, enums and other values |
| [test_yaml_content.py](test_yaml_content.py) | Entries of a YAML file, and edits of keys and references changing only their lines and keeping comments with what they describe |
| [test_line_merge.py](test_line_merge.py) | Carrying only the changed lines over to the original text |
| [test_edit_scope.py](test_edit_scope.py) | Edits each edit scope permits |
| [test_markdown_directory.py](test_markdown_directory.py) | Explanation of each file, images embedded every way they are written but not in code, links out refused, read again only after changes |
| [test_file_edit.py](test_file_edit.py) | Validation of keys, types, siblings, comments and comment lines of an edit |
| [test_reference_edit.py](test_reference_edit.py) | Validation of options, keys, places and comment lines of a reference edit |
| [test_request_decoder.py](test_request_decoder.py) | Request validation, read and edit requests included, and the request id of errors |
| [test_response_encoder.py](test_response_encoder.py) | Composed, file, changed and failed messages |
| [test_config_server.py](test_config_server.py) | End-to-end messages, file reads and edits, edit scopes, explanations, broadcast, change notices, rejection, unexpected failures, token and origin checks |
| [test_example_config.py](test_example_config.py) | The example config: deep nesting, packaged groups, experiments, extended options and dependencies between files |
| [settings_schema](settings_schema) | Structured config the document encoder tests encode |
| [conf](conf) | Config directory used by the tests |
