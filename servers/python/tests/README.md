# tests

## Overview

Tests of the config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [test_primary_config.py](test_primary_config.py) | Groups and nested groups in use, loaded configs and files in use, group options, malformed YAML, edited files, Hydra state isolation |
| [test_entry_reader.py](test_entry_reader.py) | Comment lines above keys and defaults entries, comment spacing, and keys without lines of their own |
| [test_interpolation_target_finder.py](test_interpolation_target_finder.py) | Keys an interpolation reads: absolute, relative, selected, bracketed, and none for resolver calls |
| [test_dependency_finder.py](test_dependency_finder.py) | Which file wrote a key, interpolations read across files, sections, structured configs and skipped references |
| [test_key_writers.py](test_key_writers.py) | Writers of values, of values inside lists and of sections |
| [test_access_token.py](test_access_token.py) | Admitting only the exact token, generating one, and carrying any token in a query |
| [test_file_change_watcher.py](test_file_change_watcher.py) | Reporting added, removed and edited files once, and not files noted as written or there when reset |
| [test_directory_files.py](test_directory_files.py) | Listing, reading and writing YAML files, refusing traversal, links out, the `hydra` directory and other spellings, writing through links inside, and not overwriting files changed meanwhile |
| [test_file_content_cache.py](test_file_content_cache.py) | File contents loaded once, and again after the file changes |
| [test_file_stamp.py](test_file_stamp.py) | Stamps changing with size and modification time, none for missing files |
| [test_stamp_cache.py](test_stamp_cache.py) | Values made again only after their file changes or they go stale |
| [test_document_encoder.py](test_document_encoder.py) | Field types, enums, interpolations inside lists too, missing values, loaded configs, files and dependencies |
| [test_json_converter.py](test_json_converter.py) | JSON values, non-finite floats, enums and other values |
| [test_yaml_content.py](test_yaml_content.py) | Entries of a YAML file typed as Hydra reads them, and edits of keys and references changing only their lines, keeping comments with what they describe and quoting strings Hydra would misread |
| [test_save.py](test_save.py) | Revision and scope checks, the values scope keeping keys as written and refusing new interpolations, options a group lacks |
| [test_defaults_list.py](test_defaults_list.py) | Choosing, including and excluding references, quoting groups Hydra would misread, and edits that do not fit the list |
| [test_reference_key.py](test_reference_key.py) | References named whatever their keywords, as in the cases shared with the client, entries of a parsed list, and groups relative to the file |
| [test_comment_placer.py](test_comment_placer.py) | Comment lines placed exactly as given above keys and items |
| [test_hydra_scalar_converter.py](test_hydra_scalar_converter.py) | Plain scalars as Hydra's YAML 1.1 loader reads them, and files read as OmegaConf reads them |
| [test_indentation.py](test_indentation.py) | Indentation found in a file |
| [test_source_line_inspector.py](test_source_line_inspector.py) | Indentation of a line, and whether it holds content or a comment |
| [test_line_breaks.py](test_line_breaks.py) | Splitting at every YAML line break, and telling text on one line |
| [test_mapping_key_finder.py](test_mapping_key_finder.py) | Keys of a parsed mapping found by their text |
| [test_line_merger.py](test_line_merger.py) | Carrying only the changed lines over to the original text |
| [test_edit_scope.py](test_edit_scope.py) | Edits each edit scope permits |
| [test_image_embedder.py](test_image_embedder.py) | Images embedded every way they are written, others left as written, and the images reported |
| [test_markdown_directory.py](test_markdown_directory.py) | Explanation of each file, images embedded every way they are written but not in code, links out refused, read again only after changes |
| [test_key_change.py](test_key_change.py) | Validation of keys, types, siblings, comments, comment lines and comment spacing of an edit, line breaks refused |
| [test_reference_change.py](test_reference_change.py) | Validation of options, keys, places and comment lines of a reference edit |
| [test_request_decoder.py](test_request_decoder.py) | Request validation, read and edit requests included, members removals ignore, numbers too long to read, and the request id of errors |
| [test_response_encoder.py](test_response_encoder.py) | Composed, composeFailed, file, changed and failed messages |
| [test_file_message_writer.py](test_file_message_writer.py) | `file` messages with and without the explanation, files that are not YAML, and explanations that cannot be read |
| [test_listen_host.py](test_listen_host.py) | Host clients on this machine reach a server at |
| [test_free_port_finder.py](test_free_port_finder.py) | A port free on every address of a host |
| [test_config_server.py](test_config_server.py) | End-to-end messages, file reads and edits, edit scopes, options a group lacks, explanations, broadcast, change notices and none for changes made while nobody was connected, two clients editing at once, edits whose client leaves, a watch surviving failed checks, unreadable messages, files that do not compose on connect, unexpected failures, client URLs on one port, the URL printed at start, token and origin checks |
| [test_example_config.py](test_example_config.py) | The example config: deep nesting, packaged groups, experiments, extended options and dependencies between files |
| [settings_schema](settings_schema) | Structured config the document encoder tests encode |
| [conf](conf) | Config directory used by the tests |
