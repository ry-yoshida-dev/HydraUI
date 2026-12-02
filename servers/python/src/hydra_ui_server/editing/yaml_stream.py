"""Typed view of the ruamel.yaml parser."""

from __future__ import annotations

import io
from typing import Protocol


class YamlStream(Protocol):
    """The calls and setting of a ruamel.yaml round-trip parser that ``YamlContent`` uses, with the types it needs."""

    brace_single_entry_mapping_in_flow_sequence: bool
    """Whether a mapping of one key inside an inline list is written with braces, as ``[{a: 1}]``."""

    def load(self, stream: str) -> object:
        """
        Parse YAML text.

        Parameters
        ----------
        stream : str
            The text.

        Returns
        -------
        object
            Mappings as ``CommentedMap``, sequences as ``CommentedSeq``, and scalars.
        """
        ...

    def dump(self, data: object, stream: io.StringIO) -> None:
        """
        Write data as YAML text.

        Parameters
        ----------
        data : object
            Data as :meth:`load` returns it.
        stream : io.StringIO
            Where to write the text.
        """
        ...
