import math

import pytest
from hydra.core.override_parser.overrides_parser import OverridesParser

from hydra_ui_server import JsonValue, OverrideFormatter

FORMATTER: OverrideFormatter = OverrideFormatter()
PARSER: OverridesParser = OverridesParser.create()


def parse_back(value: JsonValue) -> object:
    return PARSER.parse_override(f"key={FORMATTER.format(value)}").value()


@pytest.mark.parametrize(
    "value",
    [
        "plain",
        "with space",
        "it's",
        'double "quotes"',
        "back\\slash",
        "ends with backslash\\",
        "backslash before quote\\'",
        "backslash before newline\\\n",
        "true",
        "null",
        "123",
        "1.5",
        "",
        "a=b,c",
        "[not a list]",
        "日本語",
        "path/to/file.txt",
    ],
)
def test_strings_parse_back_unchanged(value: str) -> None:
    assert parse_back(value) == value


@pytest.mark.parametrize("value", [0, -3, 42, 0.001, 1e-05, -2.5, 1e20, True, False, None])
def test_scalars_parse_back_unchanged(value: JsonValue) -> None:
    parsed: object = parse_back(value)
    assert parsed == value
    assert type(parsed) is type(value)


def test_non_finite_floats_parse_back() -> None:
    assert parse_back(math.inf) == math.inf
    assert parse_back(-math.inf) == -math.inf
    nan: object = parse_back(math.nan)
    assert isinstance(nan, float) and math.isnan(nan)


def test_lists_and_mappings_parse_back_unchanged() -> None:
    assert parse_back([1, "a b", [True, None]]) == [1, "a b", [True, None]]
    assert parse_back({"width": 3, "name": "x y"}) == {"width": 3, "name": "x y"}


def test_plain_words_stay_unquoted() -> None:
    assert FORMATTER.format("resnet") == "resnet"
    assert FORMATTER.format("outputs/run-1.log") == "outputs/run-1.log"
    assert FORMATTER.format("true") == "'true'"


def test_group_overrides() -> None:
    assert FORMATTER.group("model", "vit", is_in_use=True) == "model=vit"
    assert FORMATTER.group("augmentation", "heavy", is_in_use=False) == "+augmentation=heavy"
    assert FORMATTER.group("optimizer", None, is_in_use=True) == "~optimizer"
