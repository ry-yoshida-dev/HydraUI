"""Key of a YAML file, as the browser edits it."""

from .mapping_entry import MappingEntry
from .value_entry import ValueEntry

type FileEntry = MappingEntry | ValueEntry
"""Key of a YAML file: one holding keys, or one holding a value."""
