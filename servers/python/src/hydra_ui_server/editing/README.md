# editing

## Overview

Reading the keys of a YAML file and writing edits of its keys and of its defaults list back to it, keeping its comments,
order and layout.

## Components

| Component | Responsibility |
|-----------|----------------|
| [yaml_content.py](yaml_content.py) | `YamlContent`: keys of a file as the browser edits them, and its text after edits |
| [file_edit.py](file_edit.py) | One edit: set, add or remove a key |
| [edit_operation.py](edit_operation.py) | Whether an edit sets, adds or removes |
| [edit_scope.py](edit_scope.py) | Which edits a server accepts: all of them, or only values and option choices |
| [reference_edit.py](reference_edit.py) | One edit of the defaults list: choose, include or exclude a reference |
| [reference_operation.py](reference_operation.py) | Whether a reference edit chooses, includes or excludes |
| [entry_type.py](entry_type.py) | What a key holds: a mapping, a scalar type, a list of scalars or anything else |
| [file_edit_error.py](file_edit_error.py) | Error of edits that do not fit the file |
| [yaml_stream.py](yaml_stream.py) | Typed view of the ruamel.yaml parser |
| [sequence_format.py](sequence_format.py) | Typed view of how ruamel.yaml writes a sequence |
