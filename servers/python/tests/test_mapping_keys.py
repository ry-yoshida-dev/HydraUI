from ruamel.yaml.comments import CommentedMap

from hydra_ui_server.editing import MappingKeys


def test_keys_are_found_by_the_text_they_are_written_as() -> None:
    mapping: CommentedMap = CommentedMap([(2, "two"), (True, "yes"), ("name", "x")])
    assert MappingKeys.find(mapping, "2") == 2
    assert MappingKeys.find(mapping, "True") is True
    assert MappingKeys.find(mapping, "name") == "name"
    assert MappingKeys.find(mapping, "missing") is None
