"""How a key is written in its file beyond its value."""

from __future__ import annotations

from dataclasses import dataclass, field

from .leading_comments import LeadingComments


@dataclass(frozen=True)
class EntryLayout:
    """
    How a key is written in its file beyond its value, so that a client removing it can write it back as it was.

    Attributes
    ----------
    leading_comments : LeadingComments
        Comment lines right above the key, at its indentation; the comment lines
        opening the file are never the first key's.
    comment_spacing : int | None
        Spaces before the ``#`` of the comment at the end of the key's line;
        ``None`` if the key has no comment there.
    item_leading_comments : dict[str, LeadingComments]
        For the top-level ``defaults`` key, the comment lines right above each
        entry of the list, at the indentation of its ``-``, by the entry's
        identity such as ``sink@output``; empty for other keys.
    """

    leading_comments: LeadingComments
    comment_spacing: int | None
    item_leading_comments: dict[str, LeadingComments] = field(default_factory=dict[str, LeadingComments])
