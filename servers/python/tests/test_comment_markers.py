import io

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap, CommentedSeq

from hydra_ui_server import LeadingComments
from hydra_ui_server.editing import CommentMarkers
from hydra_ui_server.editing.yaml_stream import YamlStream


def stream() -> YamlStream:
    return YAML()


def dumped(data: CommentedMap) -> str:
    output: io.StringIO = io.StringIO()
    stream().dump(data, output)
    return output.getvalue()


def test_markers_are_replaced_by_the_lines_as_given_at_the_indentation_below() -> None:
    markers: CommentMarkers = CommentMarkers()
    nested: CommentedMap = CommentedMap([("a", 1)])
    markers.mark(nested, "a", LeadingComments(("#  spaced  as given", "#second")))
    text: str = dumped(CommentedMap([("top", nested)]))
    assert markers.restored(text) == "top:\n  #  spaced  as given\n  #second\n  a: 1\n"


def test_items_of_lists_take_comments_and_line_endings_are_kept() -> None:
    markers: CommentMarkers = CommentMarkers()
    items: CommentedSeq = CommentedSeq([1, 2])
    markers.mark(items, 1, LeadingComments(("# two",)))
    text: str = dumped(CommentedMap([("items", items)])).replace("\n", "\r\n")
    assert markers.restored(text) == "items:\r\n- 1\r\n# two\r\n- 2\r\n"


def test_no_comments_place_no_marker() -> None:
    markers: CommentMarkers = CommentMarkers()
    mapping: CommentedMap = CommentedMap([("a", 1)])
    markers.mark(mapping, "a", LeadingComments())
    assert dumped(mapping) == "a: 1\n"
    assert markers.restored("a: 1\n") == "a: 1\n"
