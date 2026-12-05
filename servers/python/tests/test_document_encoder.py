from omegaconf import DictConfig, OmegaConf
from settings_schema import Settings

from hydra_ui_server.composition import CompositionResult, ConfigDependency, ConfigGroup, ConfigSource, KeyWriters
from hydra_ui_server.content import JsonValue
from hydra_ui_server.directory import ConfigFile
from hydra_ui_server.document import DocumentEncoder

SOURCES: ConfigSource = ConfigSource(
    config_path="config",
    file="config.yaml",
    group=None,
    package="",
    children=(ConfigSource(config_path="model/b", file="model/b.yaml", group="model", package="model", children=()),),
)


NO_WRITERS: KeyWriters = KeyWriters(leaves={}, sections={})


def encode(config: DictConfig, writers: KeyWriters = NO_WRITERS) -> dict[str, JsonValue]:
    composition: CompositionResult = CompositionResult(
        config=config,
        groups=(ConfigGroup("model", ("a", "b"), "b"),),
        sources=SOURCES,
        files=(ConfigFile("config.yaml", True), ConfigFile("model/a.yaml", False), ConfigFile("model/b.yaml", True)),
        dependencies=(ConfigDependency("model/b", "config", "model.label", "name"),),
        writers=writers,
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


def test_document_carries_groups_and_nothing_of_overrides() -> None:
    document: dict[str, JsonValue] = encode(OmegaConf.structured(Settings))
    assert document["groups"] == [{"path": "model", "options": ["a", "b"], "selected": "b"}]
    assert set(document) == {"groups", "root", "sources", "files", "dependencies"}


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
        "writer": None,
        "type": "enum",
        "value": "GREEN",
        "choices": ["RED", "GREEN"],
    }
    assert fields["palette.opacity"]["type"] == "float"
    assert fields["name"]["type"] == "string"
    assert fields["count"]["type"] == "integer"
    assert fields["is_enabled"]["type"] == "boolean"
    assert fields["sizes"] == {
        "kind": "field",
        "key": "sizes",
        "path": "sizes",
        "writer": None,
        "type": "list",
        "value": [1, 2],
    }
    assert fields["nothing"]["type"] == "any"


def test_interpolations_keep_their_expression_and_resolved_value() -> None:
    fields: dict[str, dict[str, JsonValue]] = fields_by_path(encode(OmegaConf.structured(Settings))["root"])
    assert fields["label"]["interpolation"] == "${name}-${count}"
    assert fields["label"]["interpolationTargets"] == ["name", "count"]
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


def test_interpolations_inside_lists_are_resolved() -> None:
    config: DictConfig = OmegaConf.create({"a": 1, "items": ["${a}", 2, {"b": "${a}"}], "broken": ["${absent}"]})
    fields: dict[str, dict[str, JsonValue]] = fields_by_path(encode(config)["root"])
    assert fields["items"]["type"] == "list"
    assert fields["items"]["value"] == [1, 2, {"b": 1}]
    assert fields["broken"]["value"] is None
    assert "absent" in str(fields["broken"]["resolutionError"])


def test_fields_name_the_config_that_wrote_them() -> None:
    config: DictConfig = OmegaConf.create({"model": {"depth": 3, "sizes": [1, 2], "ckpt": "???"}, "seed": 1})
    writers: KeyWriters = KeyWriters(
        leaves={("model", "depth"): "model/b", ("model", "sizes"): "config", ("model", "ckpt"): "config"},
        sections={("model",): {"config": None, "model/b": None}},
    )
    fields: dict[str, dict[str, JsonValue]] = fields_by_path(encode(config, writers)["root"])
    assert fields["model.depth"]["writer"] == "model/b"
    assert fields["model.sizes"]["writer"] == "config"
    assert fields["model.ckpt"]["writer"] == "config"
    assert fields["seed"]["writer"] is None
