"""Characters that break a line of a YAML file."""

from __future__ import annotations

import re
from typing import ClassVar


class LineBreaks:
    r"""
    Line breaks as YAML readers count them, to split a file into lines and to keep written text on one line.

    ruamel.yaml, and the YAML 1.1 loader Hydra reads files with, break lines at
    ``\r``, ``\n``, U+0085, U+2028 and U+2029, not only at ``\n``. Text written into
    a file as one line, such as a comment, must hold none of them, or a reader would
    take what follows for YAML.
    """

    _YAML_BREAK: ClassVar[re.Pattern[str]] = re.compile("\r\n|[\r\n\x85  ]")

    @classmethod
    def split(cls, text: str) -> list[str]:
        """
        Split a text into lines as ruamel.yaml numbers them.

        Parameters
        ----------
        text : str
            The text.

        Returns
        -------
        list[str]
            Its lines without their breaks; the text after the last break is the last line.
        """
        return cls._YAML_BREAK.split(text)

    @staticmethod
    def is_one_line(text: str) -> bool:
        """
        Tell whether a text holds no line break.

        Parameters
        ----------
        text : str
            The text.

        Returns
        -------
        bool
            ``False`` if it holds any character :meth:`str.splitlines` breaks at,
            which includes every line break of YAML.
        """
        return "".join(text.splitlines()) == text
