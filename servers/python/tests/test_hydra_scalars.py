import math
from typing import cast

import pytest

from hydra_ui_server.editing import HydraScalars

SCALARS: HydraScalars = HydraScalars()


@pytest.mark.parametrize("text", ["yes", "No", "on", "OFF", "1:30", "0x1F", "1_000", "1e3", ".5", "~", "", "true"])
def test_plain_scalars_hydra_reads_as_other_types(text: str) -> None:
    assert not SCALARS.is_read_as_string(text)
    assert SCALARS.written(text) == text
    assert type(SCALARS.written(text)) is not str


@pytest.mark.parametrize("text", ["resnet", "2024-01-01", "${a.b}", "a: b", "0o17"])
def test_plain_scalars_hydra_reads_as_strings(text: str) -> None:
    assert SCALARS.is_read_as_string(text)
    assert type(SCALARS.written(text)) is str


def test_text_is_loaded_as_hydra_loads_files() -> None:
    loaded: dict[str, object] = cast(dict[str, object], SCALARS.load("flag: on\nwhen: 2024-01-01\nhigh: .inf\n"))
    assert loaded["flag"] is True
    assert loaded["when"] == "2024-01-01"
    assert loaded["high"] == math.inf
