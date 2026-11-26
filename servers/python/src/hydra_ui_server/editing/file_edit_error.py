"""Error of edits that cannot be made."""


class FileEditError(Exception):
    """Raised when edits do not fit the file, such as setting a key it lacks, or the file cannot be edited."""
