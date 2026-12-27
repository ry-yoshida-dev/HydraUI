import io

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap, CommentedSeq

from hydra_ui_server.editing import CommentPlacer, LeadingComments
from hydra_ui_server.editing.yaml_stream import YamlStream


def stream() -> YamlStream:
    return YAML()


def dumped(data: CommentedMap) -> str:
    output: io.StringIO = io.StringIO()
    stream().dump(data, output)
    return output.getvalue()


def test_markers_are_replaced_by_the_lines_as_given_at_the_indentation_below() -> None:
    placer: CommentPlacer = CommentPlacer()
    nested: CommentedMap = CommentedMap([("a", 1)])
    placer.mark(nested, "a", LeadingComments(("#  spaced  as given", "#second")))
    text: str = dumped(CommentedMap([("top", nested)]))
    assert placer.restored(text) == "top:\n  #  spaced  as given\n  #second\n  a: 1\n"


def test_items_of_lists_take_comments_and_line_endings_are_kept() -> None:
    placer: CommentPlacer = CommentPlacer()
    items: CommentedSeq = CommentedSeq([1, 2])
    placer.mark(items, 1, LeadingComments(("# two",)))
    text: str = dumped(CommentedMap([("items", items)])).replace("\n", "\r\n")
    assert placer.restored(text) == "items:\r\n- 1\r\n# two\r\n- 2\r\n"


def test_no_comments_place_no_marker() -> None:
    placer: CommentPlacer = CommentPlacer()
    mapping: CommentedMap = CommentedMap([("a", 1)])
    placer.mark(mapping, "a", LeadingComments())
    assert dumped(mapping) == "a: 1\n"
    assert placer.restored("a: 1\n") == "a: 1\n"
