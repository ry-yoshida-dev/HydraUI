import math
from pathlib import Path
from typing import cast

import pytest
from omegaconf import OmegaConf

from hydra_ui_server.editing import HydraScalarConverter

CONVERTER: HydraScalarConverter = HydraScalarConverter()


@pytest.mark.parametrize("text", ["yes", "No", "on", "OFF", "1:30", "0x1F", "1_000", "1e3", ".5", "~", "", "true"])
def test_plain_scalars_hydra_reads_as_other_types(text: str) -> None:
    assert not CONVERTER.is_read_as_string(text)
    assert CONVERTER.written(text) == text
    assert type(CONVERTER.written(text)) is not str


@pytest.mark.parametrize("text", ["resnet", "2024-01-01", "${a.b}", "a: b", "0o17"])
def test_plain_scalars_hydra_reads_as_strings(text: str) -> None:
    assert CONVERTER.is_read_as_string(text)
    assert type(CONVERTER.written(text)) is str


def test_text_is_loaded_as_hydra_loads_files() -> None:
    loaded: dict[str, object] = cast(dict[str, object], CONVERTER.load("flag: on\nwhen: 2024-01-01\nhigh: .inf\n"))
    assert loaded["flag"] is True
    assert loaded["when"] == "2024-01-01"
    assert loaded["high"] == math.inf


def test_text_is_loaded_as_omegaconf_loads_files(tmp_path: Path) -> None:
    # HydraScalarConverter borrows a private loader of OmegaConf; this fails if a release reads files otherwise.
    text: str = (
        "flag: on\nduration: 1:30\nbig: 1_000\nhex: 0x1F\nwhen: 2024-01-01\nhigh: .inf\nnothing: ~\nname: yes please\n"
    )
    file: Path = tmp_path / "scalars.yaml"
    file.write_text(text, encoding="utf-8")
    assert CONVERTER.load(text) == OmegaConf.to_container(OmegaConf.load(file))
