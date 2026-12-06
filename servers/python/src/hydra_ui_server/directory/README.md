# directory

## Overview

YAML files of the config directory: which files there are, their text, their content as loaded, and which changed.

## Components

| Component | Responsibility |
|-----------|----------------|
| [files.py](files.py) | `DirectoryFiles`: listing, reading and writing the YAML files, refusing paths outside them |
| [root.py](root.py) | `RootDirectory`: a directory resolved once, telling whether a file is inside it |
| [file_listing.py](file_listing.py) | `FileListing`: the files listed at one moment, looked up by config path |
| [config_file.py](config_file.py) | YAML file and whether a composition loads it |
| [file_change_watcher.py](file_change_watcher.py) | `FileChangeWatcher`: files added, removed or changed on disk since last checked or since watching started |
| [file_content_cache.py](file_content_cache.py) | `FileContentCache`: content of each file, loaded again only after the file changes |
| [file_stamp.py](file_stamp.py) | `FileStamp`: modification time and size of a file, telling whether it changed |
| [stamp_cache.py](stamp_cache.py) | `StampCache`: values made from files, made again only after a file changes |
| [stamped_value.py](stamped_value.py) | Value made from a file, with the stamp the file had |
| [concurrent_change_error.py](concurrent_change_error.py) | `ConcurrentChangeError`: error of a write that would overwrite a change made meanwhile |
