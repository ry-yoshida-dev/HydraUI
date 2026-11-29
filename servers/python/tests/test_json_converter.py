import datetime
from enum import Enum

from hydra_ui_server.json_converter import JsonConverter

CONVERTER: JsonConverter = JsonConverter()


class Mode(Enum):
    FAST = "fast"


def test_json_values_stay_as_they_are() -> None:
    assert CONVERTER.convert({"a": [1, 2.5, "x", True, None]}) == {"a": [1, 2.5, "x", True, None]}


def test_non_finite_floats_become_the_strings_javascript_prints() -> None:
    assert CONVERTER.convert([float("nan"), float("inf"), float("-inf")]) == ["NaN", "Infinity", "-Infinity"]


def test_enums_keys_and_other_values_become_text() -> None:
    assert CONVERTER.convert({1: Mode.FAST, "day": datetime.date(2026, 1, 2)}) == {"1": "FAST", "day": "2026-01-02"}
