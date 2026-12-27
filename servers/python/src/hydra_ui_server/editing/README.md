# editing

## Overview

Reading the keys of a YAML file and writing edits of its keys and of its defaults list back to it, keeping its comments,
order and layout, and checking each save against what the server allows.

## Components

| Component | Responsibility |
|-----------|----------------|
| [save.py](save.py) | `FileEditor`: the edits of one save, checked against the edit scope, the revision and the options of each group |
| [yaml_content.py](yaml_content.py) | `YamlContent`: a parsed file, its keys, and its text after edits |
| [entry_reader.py](entry_reader.py) | `EntryReader`: keys of a file typed as Hydra reads their values with how each is written, and which keys and references it holds |
| [file_entry.py](file_entry.py) | A key of a file: one holding keys or one holding a value |
| [mapping_entry.py](mapping_entry.py) | A key holding keys |
| [value_entry.py](value_entry.py) | A key holding a value |
| [entry_layout.py](entry_layout.py) | How a key is written beyond its value: comment lines above it and the spacing of its comment |
| [written_lines.py](written_lines.py) | `WrittenLines`: lines of a file, to read the comments written around its keys |
| [keys.py](keys.py) | `KeyEditor`: setting, adding and removing keys |
| [mapping_key_finder.py](mapping_key_finder.py) | `MappingKeyFinder`: keys of a parsed mapping found by the text they are written as |
| [defaults_list.py](defaults_list.py) | `DefaultsList`: choosing, including and excluding references of the defaults list |
| [hydra_scalar_converter.py](hydra_scalar_converter.py) | `HydraScalarConverter`: plain scalars as Hydra's YAML 1.1 loader reads them, and strings quoted so it reads them back |
| [line_merger.py](line_merger.py) | `LineMerger`: carrying only the lines edits changed over to the text as written |
| [indentation.py](indentation.py) | `Indentation`: how far a file indents nested keys and list items |
| [source_line_inspector.py](source_line_inspector.py) | `SourceLineInspector`: one line as written: its indentation and whether it holds content or a comment |
| [line_breaks.py](line_breaks.py) | `LineBreaks`: line breaks as YAML readers count them, to split files and keep written text on one line |
| [comment_placer.py](comment_placer.py) | `CommentPlacer`: placing comment lines above added keys and entries exactly as given |
| [leading_comments.py](leading_comments.py) | Comment lines written directly above an added key or entry |
| [key_change.py](key_change.py) | `FileEdit`: one edit of a key: set, add or remove it |
| [operation.py](operation.py) | `EditOperation`: whether an edit sets, adds or removes |
| [scope.py](scope.py) | `EditScope`: which edits a server accepts: all of them, or only values and option choices |
| [group_options.py](group_options.py) | `GroupOptions`: the options of each config group |
| [reference_change.py](reference_change.py) | `ReferenceEdit`: one edit of the defaults list: choose, include or exclude a reference |
| [reference_operation.py](reference_operation.py) | Whether a reference edit chooses, includes or excludes |
| [reference_key.py](reference_key.py) | Group and package a reference names, without its keywords |
| [reference_keyword.py](reference_keyword.py) | Keywords a reference may be written with, such as `override` |
| [entry_kind.py](entry_kind.py) | Whether a key holds keys or a value |
| [entry_type.py](entry_type.py) | What a key holds: a mapping, a scalar type, a list of scalars or anything else |
| [error.py](error.py) | `FileEditError`: error of edits that do not fit the file or that the server does not allow |
| [invalid_yaml_error.py](invalid_yaml_error.py) | Error of a file whose text is not YAML |
| [yaml_stream.py](yaml_stream.py) | Typed view of the ruamel.yaml parser |
| [collection_format.py](collection_format.py) | Typed view of how ruamel.yaml writes a sequence or a mapping |
| [node_attribute_reader.py](node_attribute_reader.py) | `NodeAttributeReader`: typed reads of the format, positions and comments ruamel.yaml keeps on what it parses |
