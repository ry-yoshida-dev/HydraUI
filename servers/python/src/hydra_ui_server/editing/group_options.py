"""Options of the config groups, as edits of defaults lists check them."""

from __future__ import annotations

from typing import Protocol


class GroupOptions(Protocol):
    """Finds the options a config group offers."""

    def options_of(self, group: str) -> tuple[str, ...]:
        """
        Options of a config group.

        Parameters
        ----------
        group : str
            Group path from the top of the config directory, such as ``detector/backbone``.

        Returns
        -------
        tuple[str, ...]
            The options; empty for a path that is not a group.
        """
        ...
