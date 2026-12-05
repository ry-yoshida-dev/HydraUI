"""Lines of a YAML file, to read what is written around its keys."""

from __future__ import annotations

import re

from .leading_comments import LeadingComments

_LINE_BREAK: re.Pattern[str] = re.compile("\r\n|[\r\n\x85  ]")
"""Line breaks as ruamel.yaml counts lines."""


class WrittenLines:
    """
    Lines of a YAML file, numbered as ruamel.yaml numbers them.

    Parameters
    ----------
    text : str
        Text of the file.
    """

    def __init__(self, text: str) -> None:
        self._lines: list[str] = _LINE_BREAK.split(text.removeprefix("﻿"))
        self._first_content: int | None = next(
            (index for index, line in enumerate(self._lines) if self._holds_content(line)), None
        )

    def indentation_of(self, line: int) -> int:
        """
        Width of the indentation of a line.

        Parameters
        ----------
        line : int
            Line number, counted from 0.

        Returns
        -------
        int
            Number of whitespace characters the line starts with.
        """
        text: str = self._lines[line]
        return len(text) - len(text.lstrip())

    def starts_item(self, line: int) -> bool:
        """
        Tell whether a line starts with the ``-`` of a list item.

        Parameters
        ----------
        line : int
            Line number, counted from 0.

        Returns
        -------
        bool
            ``True`` if the first character after the indentation is ``-``.
        """
        return self._lines[line].lstrip().startswith("-")

    def comments_above(self, line: int) -> LeadingComments:
        """
        Comment lines right above a line, at its indentation.

        Parameters
        ----------
        line : int
            Line number, counted from 0.

        Returns
        -------
        LeadingComments
            The comment lines one after another right above the line, each as
            written after its indentation; none above the first line holding
            content, since the comment lines opening the file stay with the file.
        """
        if line == self._first_content:
            return LeadingComments()
        indentation: int = self.indentation_of(line)
        comments: list[str] = []
        for above in range(line - 1, -1, -1):
            content: str = self._lines[above].lstrip()
            if not content.startswith("#") or self.indentation_of(above) != indentation:
                break
            comments.append(content)
        return LeadingComments(tuple(reversed(comments)))

    def spaces_before(self, line: int, column: int) -> int:
        """
        Width of the whitespace right before a column of a line.

        Parameters
        ----------
        line : int
            Line number, counted from 0.
        column : int
            Column, counted from 0.

        Returns
        -------
        int
            Number of whitespace characters right before the column.
        """
        before: str = self._lines[line][:column]
        return len(before) - len(before.rstrip())

    @staticmethod
    def _holds_content(line: str) -> bool:
        content: str = line.lstrip()
        return content != "" and not content.startswith("#")
