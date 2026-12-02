# editing

## Overview

Reading the keys of a YAML file and writing edits of its keys and of its defaults list back to it, keeping its comments,
order and layout.

## Components

| Component | Responsibility |
|-----------|----------------|
| [yaml_content.py](yaml_content.py) | `YamlContent`: keys of a file as the browser edits them, and its text after edits |
| [line_merge.py](line_merge.py) | `LineMerge`: carrying only the lines edits changed over to the text as written |
| [defaults_list.py](defaults_list.py) | `DefaultsList`: choosing, including and excluding references of the defaults list |
| [reference_key.py](reference_key.py) | Group and package a reference names, without its keywords |
| [leading_comments.py](leading_comments.py) | Comment lines written directly above an added key or entry |
| [comment_markers.py](comment_markers.py) | `CommentMarkers`: placing those lines exactly as given |
| [file_edit.py](file_edit.py) | One edit: set, add or remove a key |
| [edit_operation.py](edit_operation.py) | Whether an edit sets, adds or removes |
| [edit_scope.py](edit_scope.py) | Which edits a server accepts: all of them, or only values and option choices |
| [reference_edit.py](reference_edit.py) | One edit of the defaults list: choose, include or exclude a reference |
| [reference_operation.py](reference_operation.py) | Whether a reference edit chooses, includes or excludes |
| [entry_type.py](entry_type.py) | What a key holds: a mapping, a scalar type, a list of scalars or anything else |
| [file_edit_error.py](file_edit_error.py) | Error of edits that do not fit the file |
| [yaml_stream.py](yaml_stream.py) | Typed view of the ruamel.yaml parser |
| [collection_format.py](collection_format.py) | Typed view of how ruamel.yaml writes a sequence or a mapping |
