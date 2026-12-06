import pytest

from hydra_ui_server.editing import LineBreaks


def test_text_is_split_at_every_yaml_line_break() -> None:
    assert LineBreaks.split("a\r\nb\rc\nd\x85e f g") == ["a", "b", "c", "d", "e", "f", "g"]


@pytest.mark.parametrize("line_break", ["\n", "\r", "\x85", " ", " ", "\x0b", "\x0c", "\x1c"])
def test_any_line_break_makes_text_span_lines(line_break: str) -> None:
    assert not LineBreaks.is_one_line(f"a{line_break}b")
    assert not LineBreaks.is_one_line(f"a{line_break}")


def test_text_without_breaks_is_one_line() -> None:
    assert LineBreaks.is_one_line("lowest score kept\t#")
    assert LineBreaks.is_one_line("")
