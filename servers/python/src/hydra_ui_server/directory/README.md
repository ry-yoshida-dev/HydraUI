# directory

## Overview

YAML files of the config directory: which files there are, their text, their content as loaded, and which changed.

## Components

| Component | Responsibility |
|-----------|----------------|
| [config_directory.py](config_directory.py) | `ConfigDirectory`: listing, reading and writing the YAML files, refusing paths outside them |
| [config_file.py](config_file.py) | YAML file and whether a composition loads it |
| [file_change_watcher.py](file_change_watcher.py) | `FileChangeWatcher`: files added, removed or changed on disk since last checked |
| [file_content_cache.py](file_content_cache.py) | `FileContentCache`: content of each file, loaded again only after the file changes |
| [file_version.py](file_version.py) | Content loaded from a file, with the modification time and size it had |
