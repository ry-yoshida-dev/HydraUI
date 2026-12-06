"""Comment lines written directly above an added key or entry."""

from __future__ import annotations

from dataclasses import dataclass

from .line_breaks import LineBreaks


@dataclass(frozen=True)
class LeadingComments:
    """
    Comment lines written directly above an added key or entry, at its indentation.

    Attributes
    ----------
    lines : tuple[str, ...]
        Each line as written after its indentation, ``#`` included, such as
        ``# lowest score kept``; empty for none.

    Raises
    ------
    ValueError
        If a line does not start with ``#`` or holds a line break, as YAML or
        :meth:`str.splitlines` counts them.
    """

    lines: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        """Validate the lines."""
        for line in self.lines:
            if not line.startswith("#") or not LineBreaks.is_one_line(line):
                raise ValueError(f"leading comments must be single lines starting with #, given: {line!r}")
