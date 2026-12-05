import pytest

from hydra_ui_server.editing import ReferenceKey


@pytest.mark.parametrize(
    "written", ["db@backup", "override db@backup", "optional db@backup", "optional override db@backup"]
)
def test_keywords_do_not_change_the_reference(written: str) -> None:
    assert ReferenceKey.of(written) == ReferenceKey(group="db", package="backup")


def test_a_package_makes_another_reference() -> None:
    assert ReferenceKey.of("db") == ReferenceKey(group="db", package=None)
    assert ReferenceKey.of("db") != ReferenceKey.of("db@backup")


def test_a_group_named_like_a_keyword_stays_a_group() -> None:
    assert ReferenceKey.of("override") == ReferenceKey(group="override", package=None)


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
    assert ReferenceKey.of(written).group_from(file) == group
