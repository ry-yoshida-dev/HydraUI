"""One edit of the defaults list of a YAML file."""

from __future__ import annotations

from dataclasses import dataclass

from .leading_comments import LeadingComments
from .reference_key import ReferenceKey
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
        Identity of the entry, such as ``source`` or ``sink@output``; an entry is
        found by its group and package, whatever keywords such as ``override`` it
        is written with.
    option : str | None
        Option to choose or include; ignored to exclude.
    key : str | None
        Key an included entry is written with, keywords included, such as
        ``optional sink``; ``None`` writes ``group``. Only for inclusions.
    before : str | None
        Identity of the entry, or ``_self_``, an included entry goes just before;
        with neither ``before`` nor ``after``, it goes as
        :attr:`ReferenceOperation.INCLUDE` describes. Only for inclusions.
    after : str | None
        Identity of the entry, or ``_self_``, an included entry goes just after.
        Only for inclusions, and not with ``before``.
    leading_comments : LeadingComments
        Comment lines written directly above an included entry. Only for inclusions.

    Raises
    ------
    ValueError
        If the group is empty, a choice or inclusion lacks an option, ``key``,
        ``before``, ``after`` or leading comments are given to an edit that does
        not include, ``before`` or ``after`` is empty, both are given, or ``key``
        names another reference than ``group``.
    """

    operation: ReferenceOperation
    group: str
    option: str | None = None
    key: str | None = None
    before: str | None = None
    after: str | None = None
    leading_comments: LeadingComments = LeadingComments()

    def __post_init__(self) -> None:
        """Validate the group, the option, the key, the place and the comments."""
        if not self.group.strip():
            raise ValueError("group must be a non-empty key")
        if self.operation is not ReferenceOperation.EXCLUDE and not self.option:
            raise ValueError(f"A {self.operation.value} edit needs an option, given: {self.option!r}")
        is_placed: bool = (
            self.key is not None
            or self.before is not None
            or self.after is not None
            or bool(self.leading_comments.lines)
        )
        if self.operation is not ReferenceOperation.INCLUDE and is_placed:
            raise ValueError(f"key, before, after and comments are only for include edits, not {self.operation.value}")
        if self.key is not None and ReferenceKey.from_text(self.key) != ReferenceKey.from_text(self.group):
            raise ValueError(f"key {self.key!r} names another reference than group {self.group!r}")
        if self.before is not None and self.after is not None:
            raise ValueError("An entry goes either before or after another, not both")
        for entry in (self.before, self.after):
            if entry is not None and not entry.strip():
                raise ValueError("before and after must be non-empty entries")
