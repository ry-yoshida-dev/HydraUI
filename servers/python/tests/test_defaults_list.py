from typing import cast

import pytest
from ruamel.yaml.comments import CommentedMap, CommentedSeq

from hydra_ui_server.content import JsonConverter, JsonValue
from hydra_ui_server.editing import (
    CommentPlacer,
    DefaultsList,
    FileEditError,
    HydraScalarConverter,
    ReferenceEdit,
    ReferenceOperation,
    YamlContent,
)


def listed(entries: list[object]) -> CommentedMap:
    return CommentedMap([("defaults", CommentedSeq(entries)), ("name", "x")])


def apply(root: CommentedMap, edit: ReferenceEdit) -> JsonValue:
    DefaultsList(root, CommentPlacer(), HydraScalarConverter()).apply(edit)
    return JsonConverter().convert(cast(object, root["defaults"]))


def test_choosing_keeps_the_keywords_of_the_entry() -> None:
    root: CommentedMap = listed([CommentedMap([("override db", "mysql")]), "_self_"])
    assert apply(root, ReferenceEdit(ReferenceOperation.CHOOSE, "db", "sqlite")) == [
        {"override db": "sqlite"},
        "_self_",
    ]


def test_inclusions_go_before_self_or_where_placed() -> None:
    root: CommentedMap = listed([CommentedMap([("db", "mysql")]), "_self_"])
    assert apply(root, ReferenceEdit(ReferenceOperation.INCLUDE, "cache", "redis")) == [
        {"db": "mysql"},
        {"cache": "redis"},
        "_self_",
    ]
    assert apply(root, ReferenceEdit(ReferenceOperation.INCLUDE, "log", "json", after="_self_")) == [
        {"db": "mysql"},
        {"cache": "redis"},
        "_self_",
        {"log": "json"},
    ]
    assert apply(root, ReferenceEdit(ReferenceOperation.INCLUDE, "auth", "none", before="db")) == [
        {"auth": "none"},
        {"db": "mysql"},
        {"cache": "redis"},
        "_self_",
        {"log": "json"},
    ]


def test_a_file_without_a_list_starts_one_ending_with_self() -> None:
    root: CommentedMap = CommentedMap([("name", "x")])
    assert apply(root, ReferenceEdit(ReferenceOperation.INCLUDE, "db", "mysql")) == [{"db": "mysql"}, "_self_"]
    assert list(root) == ["defaults", "name"]


def test_exclusions_remove_the_reference_by_group_and_package() -> None:
    root: CommentedMap = listed([CommentedMap([("db", "a")]), CommentedMap([("db@backup", "b")])])
    assert apply(root, ReferenceEdit(ReferenceOperation.EXCLUDE, "db@backup")) == [{"db": "a"}]


@pytest.mark.parametrize(
    ("edit", "message"),
    [
        (ReferenceEdit(ReferenceOperation.CHOOSE, "cache", "redis"), "not in the defaults list"),
        (ReferenceEdit(ReferenceOperation.INCLUDE, "db", "mysql"), "already in the defaults list"),
        (ReferenceEdit(ReferenceOperation.CHOOSE, "server", "a"), "several options"),
    ],
)
def test_edits_that_do_not_fit_the_list_are_refused(edit: ReferenceEdit, message: str) -> None:
    root: CommentedMap = listed([CommentedMap([("db", "mysql")]), CommentedMap([("server", CommentedSeq(["a", "b"]))])])
    with pytest.raises(FileEditError, match=message):
        apply(root, edit)


def test_included_groups_hydra_would_misread_are_quoted() -> None:
    text: str = YamlContent("defaults:\n  - _self_\nname: x\n").edited(
        [ReferenceEdit(ReferenceOperation.INCLUDE, "on", "x")]
    )
    assert text == "defaults:\n  - 'on': x\n  - _self_\nname: x\n"
    assert HydraScalarConverter().load(text) == {"defaults": [{"on": "x"}, "_self_"], "name": "x"}
