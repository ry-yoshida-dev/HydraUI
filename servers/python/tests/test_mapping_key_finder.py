from ruamel.yaml.comments import CommentedMap

from hydra_ui_server.editing import MappingKeyFinder


def test_keys_are_found_by_the_text_they_are_written_as() -> None:
    mapping: CommentedMap = CommentedMap([(2, "two"), (True, "yes"), ("name", "x")])
    assert MappingKeyFinder.find(mapping, "2") == 2
    assert MappingKeyFinder.find(mapping, "True") is True
    assert MappingKeyFinder.find(mapping, "name") == "name"
    assert MappingKeyFinder.find(mapping, "missing") is None
