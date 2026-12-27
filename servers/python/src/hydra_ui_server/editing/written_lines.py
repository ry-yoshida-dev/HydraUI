"""Lines of a YAML file, to read what is written around its keys."""

from __future__ import annotations

from .leading_comments import LeadingComments
from .line_breaks import LineBreaks
from .source_line_inspector import SourceLineInspector


class WrittenLines:
    """
    Lines of a YAML file, numbered as ruamel.yaml numbers them.

    Parameters
    ----------
    text : str
        Text of the file.
    """

    def __init__(self, text: str) -> None:
        self._lines: list[str] = LineBreaks.split(text.removeprefix("﻿"))
        self._first_content: int | None = next(
            (index for index, line in enumerate(self._lines) if SourceLineInspector.holds_content(line)), None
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
        return SourceLineInspector.indentation_of(self._lines[line])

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
            if not SourceLineInspector.is_comment(self._lines[above]) or self.indentation_of(above) != indentation:
                break
            comments.append(self._lines[above].lstrip())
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
