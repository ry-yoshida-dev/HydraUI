from dataclasses import dataclass, field

from omegaconf import MISSING

from .palette import Palette


@dataclass
class Settings:
    palette: Palette = field(default_factory=Palette)
    name: str = "demo"
    count: int = 3
    is_enabled: bool = True
    sizes: list[int] = field(default_factory=lambda: [1, 2])
    label: str = "${name}-${count}"
    broken: str = "${absent}"
    output: str = MISSING
    nothing: str | None = None
