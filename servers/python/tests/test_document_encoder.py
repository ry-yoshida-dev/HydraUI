from dataclasses import dataclass, field
from enum import Enum

from omegaconf import MISSING, DictConfig, OmegaConf

from hydra_ui_server import (
    Composition,
    ConfigDependency,
    ConfigFile,
    ConfigGroup,
    ConfigSelection,
    ConfigSource,
    DocumentEncoder,
    JsonValue,
)

SOURCES: ConfigSource = ConfigSource(
    config_path="config",
    file="config.yaml",
    group=None,
    package="",
    children=(ConfigSource(config_path="model/b", file="model/b.yaml", group="model", package="model", children=()),),
)


class Color(Enum):
    RED = 1
    GREEN = 2


@dataclass
class Palette:
    color: Color = Color.GREEN
    opacity: float = 0.5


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


def encode(config: DictConfig) -> dict[str, JsonValue]:
    composition: Composition = Composition(
        config=config,
        groups=(ConfigGroup("model", ("a", "b"), "b", "a"),),
        overrides=("model=b",),
        selection=ConfigSelection(groups={"model": "b"}),
        dropped_groups=(),
        dropped_values=("model.depth",),
        sources=SOURCES,
        files=(ConfigFile("config.yaml", True), ConfigFile("model/a.yaml", False), ConfigFile("model/b.yaml", True)),
        dependencies=(ConfigDependency("model/b", "config", "model.label", "name"),),
    )
    return DocumentEncoder().encode(composition)


def fields_by_path(node: JsonValue) -> dict[str, dict[str, JsonValue]]:
    assert isinstance(node, dict)
    found: dict[str, dict[str, JsonValue]] = {}
    children: JsonValue = node["children"]
    assert isinstance(children, list)
    for child in children:
        assert isinstance(child, dict)
        if child["kind"] == "section":
            found |= fields_by_path(child)
        else:
            found[str(child["path"])] = child
    return found


def test_document_carries_groups_overrides_and_dropped_edits() -> None:
    document: dict[str, JsonValue] = encode(OmegaConf.structured(Settings))
    assert document["groups"] == [{"path": "model", "options": ["a", "b"], "selected": "b", "defaultSelected": "a"}]
    assert document["overrides"] == ["model=b"]
    assert document["selection"] == {"groups": {"model": "b"}, "values": {}}
    assert document["droppedValues"] == ["model.depth"]


def test_document_carries_dependencies() -> None:
    document: dict[str, JsonValue] = encode(OmegaConf.structured(Settings))
    assert document["dependencies"] == [
        {"configPath": "model/b", "targetConfigPath": "config", "key": "model.label", "targetKey": "name"}
    ]


def test_fields_are_typed_by_their_values() -> None:
    fields: dict[str, dict[str, JsonValue]] = fields_by_path(encode(OmegaConf.structured(Settings))["root"])
    assert fields["palette.color"] == {
        "kind": "field",
        "key": "color",
        "path": "palette.color",
        "type": "enum",
        "value": "GREEN",
        "choices": ["RED", "GREEN"],
    }
    assert fields["palette.opacity"]["type"] == "float"
    assert fields["name"]["type"] == "string"
    assert fields["count"]["type"] == "integer"
    assert fields["is_enabled"]["type"] == "boolean"
    assert fields["sizes"] == {"kind": "field", "key": "sizes", "path": "sizes", "type": "list", "value": [1, 2]}
    assert fields["nothing"]["type"] == "any"


def test_interpolations_keep_their_expression_and_resolved_value() -> None:
    fields: dict[str, dict[str, JsonValue]] = fields_by_path(encode(OmegaConf.structured(Settings))["root"])
    assert fields["label"]["interpolation"] == "${name}-${count}"
    assert fields["label"]["value"] == "demo-3"
    assert fields["broken"]["value"] is None
    assert "absent" in str(fields["broken"]["resolutionError"])


def test_missing_values_are_marked() -> None:
    fields: dict[str, dict[str, JsonValue]] = fields_by_path(encode(OmegaConf.structured(Settings))["root"])
    assert fields["output"]["isMissing"] is True
    assert fields["output"]["value"] is None


def test_non_finite_floats_travel_as_strings() -> None:
    fields: dict[str, dict[str, JsonValue]] = fields_by_path(encode(OmegaConf.create({"low": float("-inf")}))["root"])
    assert fields["low"]["value"] == "-Infinity"


def test_loaded_configs_nest_and_files_tell_whether_they_are_in_use() -> None:
    document: dict[str, JsonValue] = encode(OmegaConf.structured(Settings))
    assert document["sources"] == {
        "configPath": "config",
        "file": "config.yaml",
        "group": None,
        "package": "",
        "children": [
            {"configPath": "model/b", "file": "model/b.yaml", "group": "model", "package": "model", "children": []}
        ],
    }
    assert document["files"] == [
        {"path": "config.yaml", "isInUse": True},
        {"path": "model/a.yaml", "isInUse": False},
        {"path": "model/b.yaml", "isInUse": True},
    ]
