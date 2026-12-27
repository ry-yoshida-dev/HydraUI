"""One line of a YAML file as written."""

from __future__ import annotations


class SourceLineInspector:
    """Reads one line of a YAML file as written: its indentation and whether it holds content or a comment."""

    @staticmethod
    def indentation_of(line: str) -> int:
        """
        Count the whitespace characters a line starts with.

        Parameters
        ----------
        line : str
            The line.

        Returns
        -------
        int
            Its indentation.
        """
        return len(line) - len(line.lstrip())

    @staticmethod
    def holds_content(line: str) -> bool:
        """
        Tell whether a line holds YAML content rather than nothing or a comment.

        Parameters
        ----------
        line : str
            The line.

        Returns
        -------
        bool
            ``False`` for blank lines and comment lines.
        """
        content: str = line.strip()
        return content != "" and not content.startswith("#")

    @staticmethod
    def is_comment(line: str) -> bool:
        """
        Tell whether a line is a comment line.

        Parameters
        ----------
        line : str
            The line.

        Returns
        -------
        bool
            ``True`` if its first character after the indentation is ``#``.
        """
        return line.lstrip().startswith("#")
