from hydra_ui_server.directory import FileStamp, StampCache


def test_values_are_made_again_only_when_the_stamp_differs_or_they_are_stale() -> None:
    cache: StampCache[str, int] = StampCache()
    made: list[int] = []

    def make() -> int:
        made.append(len(made))
        return len(made)

    first: FileStamp = FileStamp(modified_ns=1, size=1)
    assert cache.value("a", first, make) == 1
    assert cache.value("a", first, make) == 1
    assert cache.value("a", FileStamp(modified_ns=2, size=1), make) == 2
    assert cache.value("b", first, make) == 3
    assert cache.value("b", first, make, lambda _: False) == 4
    assert len(made) == 4
