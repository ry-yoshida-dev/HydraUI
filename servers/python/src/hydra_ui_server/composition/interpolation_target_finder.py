"""Keys an interpolation reads."""

from __future__ import annotations

import re
from typing import ClassVar


class InterpolationTargetFinder:
    """
    Finds the keys an interpolation reads.

    Node interpolations count wherever they appear, inside resolver arguments
    too, as does the key ``oc.select`` reads. Relative ones, such as ``${.size}``
    for a sibling or ``${..size}`` one level up, are read from the interpolated key.
    """

    # A node interpolation such as `${detector.input_size}` or `${..score}`; resolver calls contain `:` and are
    # skipped, though node interpolations nested in their arguments still match.
    _NODE_INTERPOLATION: ClassVar[re.Pattern[str]] = re.compile(r"(?<!\\)\$\{\s*([^${}:\s]+?)\s*\}")
    # The key `oc.select` reads, as in `${oc.select:tracker.is_enabled,false}`.
    _SELECT_KEY: ClassVar[re.Pattern[str]] = re.compile(r"(?<!\\)\$\{\s*oc\.select\s*:\s*([^${},\s]+)")
    _BRACKET: ClassVar[re.Pattern[str]] = re.compile(r"\[\s*['\"]?([^\]'\"]*?)['\"]?\s*\]")

    def find_targets(self, text: str, key: tuple[str, ...]) -> tuple[tuple[str, ...], ...]:
        """
        Keys an interpolation reads.

        Parameters
        ----------
        text : str
            The value holding the interpolation, such as ``${model.width}`` or ``out/${name}``.
        key : tuple[str, ...]
            Keys leading to the interpolated value in the composed config.

        Returns
        -------
        tuple[tuple[str, ...], ...]
            Keys read, each once, in the order written; empty for a value reading
            no key, such as a resolver call, and leaving out relative ones reaching
            above the top.
        """
        matches: list[re.Match[str]] = sorted(
            (*self._NODE_INTERPOLATION.finditer(text), *self._SELECT_KEY.finditer(text)),
            key=lambda match: match.start(),
        )
        targets: dict[tuple[str, ...], None] = {}
        for match in matches:
            target: tuple[str, ...] | None = self._absolute(match.group(1), key)
            if target is not None:
                targets[target] = None
        return tuple(targets)

    def _absolute(self, reference: str, key: tuple[str, ...]) -> tuple[str, ...] | None:
        # `${.x}` reads a sibling of the interpolated key, and each further leading dot one level up.
        dotted: str = self._BRACKET.sub(r".\1", reference)
        relative: str = dotted.lstrip(".")
        depth: int = len(dotted) - len(relative)
        parts: tuple[str, ...] = tuple(part for part in relative.split(".") if part)
        if not parts:
            return None
        if depth == 0:
            return parts
        parent: tuple[str, ...] = key[:-1]
        if depth - 1 > len(parent):
            return None
        return (*parent[: len(parent) - (depth - 1)], *parts)
