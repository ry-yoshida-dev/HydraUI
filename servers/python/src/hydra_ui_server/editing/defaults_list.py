"""Edits of the defaults list of a YAML file."""

from __future__ import annotations

from collections.abc import Callable, Iterable
from typing import cast

from ruamel.yaml.comments import CommentedMap, CommentedSeq

from ..content.hydra_keys import DEFAULTS_KEY, SELF_REFERENCE
from .comment_markers import CommentMarkers
from .file_edit_error import FileEditError
from .hydra_scalars import HydraScalars
from .reference_edit import ReferenceEdit
from .reference_key import ReferenceKey
from .reference_operation import ReferenceOperation


class DefaultsList:
    """
    Defaults list of a file's top-level mapping, edited one reference at a time.

    A reference is found by its group and package, whatever keywords such as
    ``override`` or ``optional`` it is written with.

    Parameters
    ----------
    root : CommentedMap
        Top-level mapping of the file, changed in place.
    markers : CommentMarkers
        Where the comment lines above included entries are placed.
    scalars : HydraScalars
        How Hydra reads plain scalars, so options are written as it reads them back.
    """

    # Not a dataclass: type checkers lose the type of a CommentedMap declared as a field.
    def __init__(self, root: CommentedMap, markers: CommentMarkers, scalars: HydraScalars) -> None:
        self._root: CommentedMap = root
        self._markers: CommentMarkers = markers
        self._scalars: HydraScalars = scalars

    def apply(self, edit: ReferenceEdit) -> None:
        """
        Make one edit of the list.

        Parameters
        ----------
        edit : ReferenceEdit
            The edit.

        Raises
        ------
        FileEditError
            If the edit does not fit the list, such as choosing a reference it
            lacks or including one it has.
        """
        found: object | None = next((key for key in self._keys() if str(key) == DEFAULTS_KEY), None)
        items: object = None if found is None else cast(object, self._root[found])
        if items is None:
            self._start(found, edit)
            return
        if not isinstance(items, CommentedSeq):
            raise FileEditError("The defaults list of the file is not a list")
        index: int | None = self._index_of(items, ReferenceKey.of(edit.group))
        match edit.operation:
            case ReferenceOperation.CHOOSE:
                if index is None:
                    raise FileEditError(f"{edit.group} is not in the defaults list")
                entry: CommentedMap = cast(CommentedMap, items[index])
                key: object = next(iter(cast(Iterable[object], entry)))
                if isinstance(cast(object, entry[key]), list | dict):
                    raise FileEditError(f"{edit.group} selects several options; only a single option can be chosen")
                entry[key] = self._option(edit)
            case ReferenceOperation.INCLUDE:
                if index is not None:
                    raise FileEditError(f"{edit.group} is already in the defaults list")
                position: int = self._position_of(items, edit)
                # ruamel.yaml leaves insert untyped, so it is read through getattr.
                insert_item: Callable[[int, object], None] = getattr(items, "insert")
                insert_item(position, self._entry(edit))
                self._markers.mark(items, position, edit.leading_comments)
            case ReferenceOperation.EXCLUDE:
                if index is None:
                    raise FileEditError(f"{edit.group} is not in the defaults list")
                del items[index]

    def _start(self, found: object | None, edit: ReferenceEdit) -> None:
        if edit.operation is not ReferenceOperation.INCLUDE:
            raise FileEditError(f"The file has no defaults list to find {edit.group} in")
        if edit.after is not None or edit.before not in (None, SELF_REFERENCE):
            raise FileEditError(f"The file has no defaults list to find {edit.after or edit.before} in")
        # A new list ends with _self_, so that the file's own keys still come after the configs it refers to.
        items: CommentedSeq = CommentedSeq([self._entry(edit), SELF_REFERENCE])
        self._markers.mark(items, 0, edit.leading_comments)
        if found is not None:
            self._root[found] = items
            return
        insert_key: Callable[[int, object, object], None] = getattr(self._root, "insert")
        insert_key(0, DEFAULTS_KEY, items)

    def _keys(self) -> Iterable[object]:
        return cast(Iterable[object], self._root)

    def _position_of(self, items: CommentedSeq, edit: ReferenceEdit) -> int:
        # Without an entry to go before or after, a reference goes before _self_, so the file's own keys come last.
        if edit.after is not None:
            return self._index_of_entry(items, edit.after) + 1
        if edit.before is not None:
            return self._index_of_entry(items, edit.before)
        plain: list[object] = list(cast(Iterable[object], items))
        return plain.index(SELF_REFERENCE) if SELF_REFERENCE in plain else len(plain)

    def _index_of_entry(self, items: CommentedSeq, entry: str) -> int:
        index: int | None = (
            next((index for index, item in enumerate(cast(Iterable[object], items)) if item == SELF_REFERENCE), None)
            if entry == SELF_REFERENCE
            else self._index_of(items, ReferenceKey.of(entry))
        )
        if index is None:
            raise FileEditError(f"{entry} is not in the defaults list")
        return index

    def _entry(self, edit: ReferenceEdit) -> CommentedMap:
        return CommentedMap([(edit.key or edit.group, self._option(edit))])

    def _option(self, edit: ReferenceEdit) -> str | None:
        return None if edit.option is None else self._scalars.written(edit.option)

    @staticmethod
    def _index_of(items: CommentedSeq, wanted: ReferenceKey) -> int | None:
        for index, item in enumerate(cast(Iterable[object], items)):
            if not isinstance(item, CommentedMap) or len(item) != 1:
                continue
            key: object = next(iter(cast(Iterable[object], item)))
            if ReferenceKey.of(str(key)) == wanted:
                return index
        return None
