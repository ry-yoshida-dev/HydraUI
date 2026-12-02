from hydra_ui_server.composition import KeyWriters

WRITERS: KeyWriters = KeyWriters(
    leaves={("model", "depth"): "model/vit", ("model", "sizes"): "config", ("seed",): "config"},
    sections={("model",): {"config": None, "model/vit": None}},
)


def test_a_value_was_written_by_the_last_config_setting_it_or_the_list_holding_it() -> None:
    assert WRITERS.writer_of(("model", "depth")) == "model/vit"
    assert WRITERS.writer_of(("model", "sizes", "0")) == "config"
    assert WRITERS.writer_of(("absent",)) is None


def test_a_section_was_written_by_every_config_writing_inside_it_in_merge_order() -> None:
    assert WRITERS.writers_of(("model",)) == ["config", "model/vit"]
    assert WRITERS.writers_of(("seed",)) == ["config"]
    assert WRITERS.writers_of(("absent",)) == []
