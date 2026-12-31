import json
from pathlib import Path

import pytest
from ruamel.yaml.comments import CommentedMap

from hydra_ui_server.editing import ReferenceKey

SHARED_CASES: Path = Path(__file__).parents[3] / "spec" / "fixtures" / "reference-keys.json"


def shared_cases() -> list[dict[str, str | None]]:
    cases: list[dict[str, str | None]] = json.loads(SHARED_CASES.read_text(encoding="utf-8"))
    return cases


@pytest.mark.parametrize("case", shared_cases(), ids=lambda case: str(case["key"]))
def test_keys_name_the_references_the_client_reads_from_them(case: dict[str, str | None]) -> None:
    key: ReferenceKey = ReferenceKey.from_text(str(case["key"]))
    assert key == ReferenceKey(group=str(case["group"]), package=case["package"])
    assert key.identity == case["identity"]


@pytest.mark.parametrize(
    "written", ["db@backup", "override db@backup", "optional db@backup", "optional override db@backup"]
)
def test_keywords_do_not_change_the_reference(written: str) -> None:
    assert ReferenceKey.from_text(written) == ReferenceKey(group="db", package="backup")


def test_a_package_makes_another_reference() -> None:
    assert ReferenceKey.from_text("db") == ReferenceKey(group="db", package=None)
    assert ReferenceKey.from_text("db") != ReferenceKey.from_text("db@backup")


def test_a_group_named_like_a_keyword_stays_a_group() -> None:
    assert ReferenceKey.from_text("override") == ReferenceKey(group="override", package=None)


@pytest.mark.parametrize(
    ("written", "file", "group"),
    [
        ("backbone", "detector/yolo.yaml", "detector/backbone"),
        ("backbone/stem", "detector/yolo.yaml", "detector/backbone/stem"),
        ("db", "config.yaml", "db"),
        ("/source", "experiment/night.yaml", "source"),
        ("override hydra/launcher", "config.yaml", "hydra/launcher"),
    ],
)
def test_groups_are_relative_to_the_file_unless_absolute(written: str, file: str, group: str) -> None:
    assert ReferenceKey.from_text(written).group_from(file) == group


def test_entries_of_a_parsed_list_name_their_reference() -> None:
    assert ReferenceKey.from_entry(CommentedMap([("override db@backup", "mysql")])) == ReferenceKey("db", "backup")
    assert ReferenceKey.from_entry("_self_") is None
    assert ReferenceKey.from_entry(CommentedMap([("a", 1), ("b", 2)])) is None
