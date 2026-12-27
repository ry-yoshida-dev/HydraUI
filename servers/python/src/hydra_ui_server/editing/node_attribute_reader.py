"""Typed reads of what ruamel.yaml keeps on the collections it parses."""

from __future__ import annotations

from typing import cast

from ruamel.yaml.comments import CommentedMap, CommentedSeq

from .collection_format import CollectionFormat


class NodeAttributeReader:
    """
    Reads the attributes ruamel.yaml keeps on a parsed mapping or sequence, which it leaves untyped.

    Collections the editor creates itself, not parsed from a text, have no
    positions and no comments.
    """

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
        format_attribute: CollectionFormat = getattr(collection, "fa")
        return format_attribute

    @staticmethod
    def is_inline(collection: CommentedSeq | CommentedMap) -> bool:
        """
        Tell whether a collection is written inline, as ``[a, b]`` or ``{a: 1}``.

        Parameters
        ----------
        collection : CommentedSeq | CommentedMap
            The sequence or mapping.

        Returns
        -------
        bool
            ``True`` for an inline collection.
        """
        return NodeAttributeReader.format_of(collection).flow_style() is True

    @staticmethod
    def position_of(collection: CommentedSeq | CommentedMap, key: object) -> tuple[int, int] | None:
        """
        Where a key of a mapping, or an item of a sequence, is written.

        Parameters
        ----------
        collection : CommentedSeq | CommentedMap
            The mapping or sequence, as parsed.
        key : object
            The key, or the index of the item.

        Returns
        -------
        tuple[int, int] | None
            Line and column, counted from 0, of the key or of the item's first
            character; ``None`` for a key the text does not write there, such as
            one merged in with ``<<``.
        """
        positions: object = getattr(getattr(collection, "lc", None), "data", None)
        if not isinstance(positions, dict):
            return None
        position: object = cast(dict[object, object], positions).get(key)
        if not isinstance(position, list) or len(cast(list[object], position)) < 2:
            return None
        line, column = cast(list[object], position)[:2]
        return (line, column) if isinstance(line, int) and isinstance(column, int) else None

    @staticmethod
    def end_comment_of(mapping: CommentedMap, key: object) -> object | None:
        """
        Comment token ruamel.yaml keeps after the value of a key.

        Parameters
        ----------
        mapping : CommentedMap
            The mapping, as parsed.
        key : object
            The key.

        Returns
        -------
        object | None
            The token, holding the comment after the value and the comment lines
            below it, or ``None`` if there is none.
        """
        comments: object = getattr(getattr(mapping, "ca", None), "items", None)
        if not isinstance(comments, dict):
            return None
        tokens: object = cast(dict[object, object], comments).get(key)
        if not isinstance(tokens, list) or len(cast(list[object], tokens)) < 3:
            return None
        token: object = cast(list[object], tokens)[2]
        return token
