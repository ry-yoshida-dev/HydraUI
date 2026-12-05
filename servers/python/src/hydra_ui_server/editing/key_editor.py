"""Edits of the keys of a parsed YAML file."""

from __future__ import annotations

import math
from collections.abc import Callable, Iterable
from typing import ClassVar, cast

from ruamel.yaml.comments import CommentedMap, CommentedSeq
from ruamel.yaml.error import CommentMark
from ruamel.yaml.tokens import CommentToken

from ..content.hydra_keys import DEFAULTS_KEY
from ..content.json_value import JsonValue
from .collection_format import CollectionFormat
from .comment_markers import CommentMarkers
from .entry_type import EntryType
from .file_edit import FileEdit
from .file_edit_error import FileEditError
from .hydra_scalars import HydraScalars
from .operation import EditOperation


class KeyEditor:
    """
    Sets, adds and removes keys of a parsed YAML file, writing values so that Hydra reads them back as given.

    Strings Hydra would read as another type unquoted, such as ``yes``, are
    written in quotes, and the non-finite floats JSON cannot hold are given as
    ``"NaN"``, ``"Infinity"`` and ``"-Infinity"``.

    Parameters
    ----------
    root : CommentedMap
        Top-level mapping of the file, changed in place.
    markers : CommentMarkers
        Where the comment lines above added keys are placed.
    scalars : HydraScalars
        How Hydra reads plain scalars.
    """

    NON_FINITE_FLOATS: ClassVar[dict[str, float]] = {
        "NaN": math.nan,
        "Infinity": math.inf,
        "-Infinity": -math.inf,
    }
    """Strings standing for the floats JSON cannot hold, as the protocol sends them."""

    def __init__(self, root: CommentedMap, markers: CommentMarkers, scalars: HydraScalars) -> None:
        self._root: CommentedMap = root
        self._markers: CommentMarkers = markers
        self._scalars: HydraScalars = scalars

    def apply(self, edit: FileEdit) -> None:
        """
        Make one edit.

        Parameters
        ----------
        edit : FileEdit
            The edit.

        Raises
        ------
        FileEditError
            If the edit touches the defaults list or does not fit the file, such as
            setting a key it lacks or adding one it has.
        """
        dotted: str = ".".join(edit.key)
        if edit.key[0] == DEFAULTS_KEY:
            raise FileEditError(f"{dotted} is the defaults list; choose, include or exclude its references instead")
        parent: CommentedMap = self._parent(edit.key)
        name: str = edit.key[-1]
        existing: object | None = self._find(parent, name)
        match edit.operation:
            case EditOperation.SET:
                if existing is None:
                    raise FileEditError(f"{dotted} is not in the file")
                current: object = cast(object, parent[existing])
                if isinstance(current, CommentedMap):
                    raise FileEditError(f"{dotted} holds keys; edit them one by one")
                parent[existing] = self._value(edit, current)
            case EditOperation.ADD:
                if existing is not None:
                    raise FileEditError(f"{dotted} is already in the file")
                self._add(parent, edit)
            case EditOperation.REMOVE:
                if existing is None:
                    raise FileEditError(f"{dotted} is not in the file")
                del parent[existing]

    @staticmethod
    def format_of(collection: CommentedSeq | CommentedMap) -> CollectionFormat:
        """
        Format ruamel.yaml keeps for a sequence or a mapping.

        Parameters
        ----------
        collection : CommentedSeq | CommentedMap
            The sequence or mapping.

        Returns
        -------
        CollectionFormat
            Whether it is written inline, changeable.
        """
        # ruamel.yaml leaves the format attribute untyped, so it is read through getattr.
        format_attribute: CollectionFormat = getattr(collection, "fa")
        return format_attribute

    def _add(self, parent: CommentedMap, edit: FileEdit) -> None:
        name: str = self._scalars.written(edit.key[-1])
        value: object = self._value(edit, None)
        if edit.before is None:
            parent[name] = value
        else:
            sibling: object | None = self._find(parent, edit.before)
            if sibling is None:
                raise FileEditError(f"{'.'.join((*edit.key[:-1], edit.before))} is not in the file")
            # ruamel.yaml leaves insert and the comment calls untyped, so they are read through getattr.
            insert_key: Callable[[int, object, object], None] = getattr(parent, "insert")
            insert_key(list(cast(Iterable[object], parent)).index(sibling), name, value)
        self._markers.mark(parent, name, edit.leading_comments)
        if edit.comment is not None:
            # yaml_add_eol_comment takes the column of nearby comments; a token at column 0 is written one space after
            # the value plus the spaces it starts with, so it sets the spacing exactly.
            add_comment: Callable[[list[CommentToken | None], object], None] = getattr(parent, "_yaml_add_eol_comment")
            token: str = " " * (edit.comment_spacing - 1) + f"# {edit.comment}"
            add_comment([CommentToken(token, CommentMark(0)), None], name)

    def _parent(self, key: tuple[str, ...]) -> CommentedMap:
        node: CommentedMap = self._root
        for depth, name in enumerate(key[:-1]):
            found: object | None = self._find(node, name)
            if found is None:
                raise FileEditError(f"{'.'.join(key[: depth + 1])} is not in the file")
            child: object = cast(object, node[found])
            if not isinstance(child, CommentedMap):
                raise FileEditError(f"{'.'.join(key[: depth + 1])} does not hold keys")
            node = child
        return node

    @staticmethod
    def _find(mapping: CommentedMap, name: str) -> object | None:
        for key in cast(Iterable[object], mapping):
            if str(key) == name:
                return key
        return None

    def _value(self, edit: FileEdit, current: object) -> object:
        dotted: str = ".".join(edit.key)
        value: JsonValue = edit.value
        match edit.entry_type:
            case EntryType.MAPPING:
                return CommentedMap()
            case EntryType.INTEGER if isinstance(value, int) and not isinstance(value, bool):
                return value
            case EntryType.FLOAT if (
                isinstance(value, int | float) and not isinstance(value, bool) and math.isfinite(value)
            ):
                return float(value)
            case EntryType.FLOAT if isinstance(value, str) and value in self.NON_FINITE_FLOATS:
                return self.NON_FINITE_FLOATS[value]
            case EntryType.BOOLEAN if isinstance(value, bool):
                return value
            case EntryType.STRING if isinstance(value, str):
                return self._scalars.written(value)
            case EntryType.NULL:
                return None
            case EntryType.LIST if isinstance(value, list) and all(EntryType.is_list_item(item) for item in value):
                items: CommentedSeq = CommentedSeq(self._written(item) for item in value)
                # Keep a list written one item per line that way; write other lists inline, as [a, b].
                is_block: bool = isinstance(current, CommentedSeq) and self.format_of(current).flow_style() is False
                if not is_block:
                    self.format_of(items).set_flow_style()
                return items
            case EntryType.OTHER:
                written: object = self._written(value)
                # Keep a collection written inline that way; write others one item per line.
                if isinstance(written, CommentedSeq | CommentedMap) and self._is_inline(current):
                    self.format_of(written).set_flow_style()
                return written
            case _:
                type_name: str = "no type" if edit.entry_type is None else edit.entry_type.value
                raise FileEditError(f"The value of {dotted} is not a valid {type_name}: {value!r}")

    def _written(self, value: JsonValue) -> object:
        match value:
            case dict():
                return CommentedMap((self._scalars.written(key), self._written(item)) for key, item in value.items())
            case list():
                return CommentedSeq(self._written(item) for item in value)
            case str():
                return self._scalars.written(value)
            case _:
                return value

    def _is_inline(self, current: object) -> bool:
        return isinstance(current, CommentedSeq | CommentedMap) and self.format_of(current).flow_style() is True
