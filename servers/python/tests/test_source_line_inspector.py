import pytest

from hydra_ui_server.editing import SourceLineInspector


def test_indentation_counts_the_leading_whitespace() -> None:
    assert SourceLineInspector.indentation_of("   x: 1") == 3
    assert SourceLineInspector.indentation_of("x: 1") == 0


@pytest.mark.parametrize(
    ("line", "is_content", "is_comment"),
    [
        ("a: 1", True, False),
        ("  - b", True, False),
        ("  # note", False, True),
        ("   ", False, False),
        ("", False, False),
    ],
)
def test_lines_hold_content_a_comment_or_nothing(line: str, is_content: bool, is_comment: bool) -> None:
    assert SourceLineInspector.holds_content(line) is is_content
    assert SourceLineInspector.is_comment(line) is is_comment
