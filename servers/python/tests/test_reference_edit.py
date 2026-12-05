import pytest

from hydra_ui_server.editing import LeadingComments, ReferenceEdit, ReferenceOperation


def test_choices_and_inclusions_need_an_option() -> None:
    with pytest.raises(ValueError, match="needs an option"):
        ReferenceEdit(ReferenceOperation.CHOOSE, "db")
    with pytest.raises(ValueError, match="needs an option"):
        ReferenceEdit(ReferenceOperation.INCLUDE, "db", "")
    assert ReferenceEdit(ReferenceOperation.EXCLUDE, "db").option is None


@pytest.mark.parametrize("operation", [ReferenceOperation.CHOOSE, ReferenceOperation.EXCLUDE])
def test_only_inclusions_take_a_key_and_an_entry_to_go_before(operation: ReferenceOperation) -> None:
    with pytest.raises(ValueError, match="only for include"):
        ReferenceEdit(operation, "db", "mysql", key="optional db")
    with pytest.raises(ValueError, match="only for include"):
        ReferenceEdit(operation, "db", "mysql", before="_self_")


def test_the_key_must_name_the_same_reference_as_the_group() -> None:
    assert ReferenceEdit(ReferenceOperation.INCLUDE, "db@pkg", "mysql", key="override optional db@pkg").key
    for other in ("optional db", "db@other", "optional", ""):
        with pytest.raises(ValueError, match="another reference"):
            ReferenceEdit(ReferenceOperation.INCLUDE, "db@pkg", "mysql", key=other)
    with pytest.raises(ValueError, match="non-empty entries"):
        ReferenceEdit(ReferenceOperation.INCLUDE, "db", "mysql", before=" ")
    with pytest.raises(ValueError, match="non-empty entries"):
        ReferenceEdit(ReferenceOperation.INCLUDE, "db", "mysql", after="")


def test_an_entry_goes_either_before_or_after_another() -> None:
    with pytest.raises(ValueError, match="not both"):
        ReferenceEdit(ReferenceOperation.INCLUDE, "db", "mysql", before="_self_", after="model")


@pytest.mark.parametrize("operation", [ReferenceOperation.CHOOSE, ReferenceOperation.EXCLUDE])
def test_only_inclusions_take_an_entry_to_go_after_or_comments(operation: ReferenceOperation) -> None:
    with pytest.raises(ValueError, match="only for include"):
        ReferenceEdit(operation, "db", "mysql", after="_self_")
    with pytest.raises(ValueError, match="only for include"):
        ReferenceEdit(operation, "db", "mysql", leading_comments=LeadingComments(("# db",)))
