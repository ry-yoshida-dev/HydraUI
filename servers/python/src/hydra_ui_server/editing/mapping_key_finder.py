"""Keys of a parsed YAML mapping, found by the text they are written as."""

from __future__ import annotations

from collections.abc import Iterable
from typing import cast

from ruamel.yaml.comments import CommentedMap


class MappingKeyFinder:
    """
    Finds the keys of a mapping ruamel.yaml parsed by their text.

    ruamel.yaml keeps keys as the scalars it reads, such as ``1`` or ``True``,
    while edits name them by their text, so keys are compared by their string form.
    """

    @staticmethod
    def find(mapping: CommentedMap, name: str) -> object | None:
        """
        Find the key of a mapping written as a text.

        Parameters
        ----------
        mapping : CommentedMap
            The mapping.
        name : str
            Text of the key, such as ``1`` or ``defaults``.

        Returns
        -------
        object | None
            The key as the mapping holds it, or ``None`` if it has none of that text.
        """
        return next((key for key in cast(Iterable[object], mapping) if str(key) == name), None)
