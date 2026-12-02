"""Comment lines placed above added keys and entries exactly as given."""

from __future__ import annotations

import uuid
from collections.abc import Callable

from ruamel.yaml.comments import CommentedMap, CommentedSeq

from .leading_comments import LeadingComments


class CommentMarkers:
    """
    Places comment lines above added keys and entries, written exactly as given.

    ruamel.yaml writes the comments it is given as ``# text``; to write lines as
    given, each set of lines is first placed as one marker comment, which
    ruamel.yaml writes right above the key or entry at its indentation, and the
    marker is then replaced by the lines in the text.
    """

    def __init__(self) -> None:
        self._prefix: str = f"hydra-ui-{uuid.uuid4().hex}-"
        self._comments: dict[str, LeadingComments] = {}

    def mark(self, collection: CommentedMap | CommentedSeq, key: object, comments: LeadingComments) -> None:
        """
        Place comment lines above a key of a mapping or an item of a sequence.

        Parameters
        ----------
        collection : CommentedMap | CommentedSeq
            Mapping or sequence holding the key or item.
        key : object
            The key, or the index of the item.
        comments : LeadingComments
            Lines to write above it.
        """
        if not comments.lines:
            return
        marker: str = f"{self._prefix}{len(self._comments)}"
        self._comments[marker] = comments
        # ruamel.yaml leaves the comment calls untyped, so they are read through getattr.
        set_before: Callable[[object, str], None] = getattr(collection, "yaml_set_comment_before_after_key")
        set_before(key, marker)

    def restored(self, text: str) -> str:
        """
        Replace the markers of a text by their comment lines.

        Parameters
        ----------
        text : str
            Text ruamel.yaml wrote, or text merged from it.

        Returns
        -------
        str
            The text with each marker line replaced by its comment lines, indented
            as the line below it.
        """
        if not self._comments:
            return text
        lines: list[str] = text.split("\n")
        restored: list[str] = []
        for index, line in enumerate(lines):
            comments: LeadingComments | None = self._comments.get(line.strip().removeprefix("# "))
            if comments is None:
                restored.append(line)
                continue
            below: str = lines[index + 1] if index + 1 < len(lines) else ""
            indent: str = below[: len(below) - len(below.lstrip())]
            ending: str = "\r" if line.endswith("\r") else ""
            restored.extend(indent + comment + ending for comment in comments.lines)
        return "\n".join(restored)
