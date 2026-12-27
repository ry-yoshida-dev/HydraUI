"""The floats JSON cannot hold, as the protocol sends them."""

from __future__ import annotations

import math
from typing import ClassVar


class NonFiniteFloatConverter:
    """
    Spells NaN and the infinities as the strings JavaScript prints for them, and reads them back.

    JSON has no NaN or infinity, so the protocol sends them as ``"NaN"``,
    ``"Infinity"`` and ``"-Infinity"``.
    """

    _BY_NAME: ClassVar[dict[str, float]] = {"NaN": math.nan, "Infinity": math.inf, "-Infinity": -math.inf}

    @staticmethod
    def name_of(value: float) -> str | None:
        """
        Spell a float JSON cannot hold as a string.

        Parameters
        ----------
        value : float
            The float.

        Returns
        -------
        str | None
            ``"NaN"``, ``"Infinity"`` or ``"-Infinity"``; ``None`` for a finite float.
        """
        if math.isnan(value):
            return "NaN"
        if math.isinf(value):
            return "Infinity" if value > 0 else "-Infinity"
        return None

    @classmethod
    def value_of(cls, name: str) -> float | None:
        """
        Read the float a string stands for.

        Parameters
        ----------
        name : str
            The string.

        Returns
        -------
        float | None
            NaN or an infinity; ``None`` for any other string.
        """
        return cls._BY_NAME.get(name)
