"""Error of a write that would overwrite a change made meanwhile."""


class ConcurrentChangeError(Exception):
    """Raised when a file no longer holds the text an edit was made on by the time the edit is written."""
