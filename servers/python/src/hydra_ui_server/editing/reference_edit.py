"""One edit of the defaults list of a YAML file."""

from __future__ import annotations

from dataclasses import dataclass

from .reference_operation import ReferenceOperation


@dataclass(frozen=True)
class ReferenceEdit:
    """
    Change of one reference of a defaults list: an entry ``group: option``.

    Attributes
    ----------
    operation : ReferenceOperation
        Whether to choose another option, include the reference or exclude it.
    group : str
        Key of the entry as written, such as ``source`` or ``sink@output``.
    option : str | None
        Option to choose or include; ignored to exclude.

    Raises
    ------
    ValueError
        If the group is empty, or a choice or inclusion lacks an option.
    """

    operation: ReferenceOperation
    group: str
    option: str | None = None

    def __post_init__(self) -> None:
        """Validate the group and the option."""
        if not self.group.strip():
            raise ValueError("group must be a non-empty key")
        if self.operation is not ReferenceOperation.EXCLUDE and not self.option:
            raise ValueError(f"A {self.operation.value} edit needs an option, given: {self.option!r}")
