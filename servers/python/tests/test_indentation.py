from hydra_ui_server.editing import Indentation


def test_the_first_nested_key_and_list_decide_the_indentation() -> None:
    text: str = "# top\na:\n    b: 1\nitems:\n  - 1\nc:\n  d: 2\n"
    assert Indentation.of(text) == Indentation(mapping=4, sequence_offset=2)


def test_lists_written_flush_with_their_key_have_no_offset() -> None:
    assert Indentation.of("items:\n- 1\n") == Indentation(mapping=2, sequence_offset=0)


def test_files_without_nesting_take_the_default() -> None:
    assert Indentation.of("a: 1\n") == Indentation()
    assert Indentation.width_of("   x") == 3
