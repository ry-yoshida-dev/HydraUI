from dataclasses import dataclass

from .color import Color


@dataclass
class Palette:
    color: Color = Color.GREEN
    opacity: float = 0.5
