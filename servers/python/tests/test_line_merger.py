from hydra_ui_server.editing import LineMerger

MERGER: LineMerger = LineMerger()


def test_without_differences_the_original_is_kept_as_it_is() -> None:
    assert MERGER.merged("a: ~\nb: [1,2]", "a:\nb: [1, 2]\n", "a:\nb: [1, 2]\n") == "a: ~\nb: [1,2]"


def test_only_changed_lines_replace_the_original() -> None:
    assert MERGER.merged("a: ~\nb: 1\n", "a:\nb: 1\n", "a:\nb: 2\n") == "a: ~\nb: 2\n"


def test_lines_written_differently_in_number_are_replaced_whole() -> None:
    assert MERGER.merged("", "{}\n", "seed: 7\n") == "seed: 7\n"
    assert MERGER.merged("a: 1\n", "a: 1\n", "{}\n") == "{}\n"


def test_added_lines_go_above_the_comments_before_them() -> None:
    original: str = "a: 1\n\n# about b\nb: 2\n"
    assert MERGER.merged(original, original, "a: 1\n\n# about b\nc: 3\nb: 2\n") == "a: 1\nc: 3\n\n# about b\nb: 2\n"


def test_the_comments_at_the_top_stay_first() -> None:
    assert MERGER.merged("# header\na: 1\n", "# header\na: 1\n", "# header\nz: 0\na: 1\n") == "# header\nz: 0\na: 1\n"
