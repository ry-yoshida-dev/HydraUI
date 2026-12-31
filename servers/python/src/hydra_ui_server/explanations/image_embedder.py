"""Embedding of the images a Markdown text refers to."""

from __future__ import annotations

import base64
import re
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import unquote

from ..directory.file_stamp import FileStamp
from ..directory.root import RootDirectory
from .embedded_markdown import EmbeddedMarkdown

_MEDIA_TYPES: dict[str, str] = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
}
# Fenced code blocks and code spans, whose text is shown as written. A fence closes only on a line holding nothing but
# a fence of the same character at least as long, and a backtick fence's info string holds no backtick.
_CODE: re.Pattern[str] = re.compile(
    r"^ {0,3}(`{3,})[^`\n]*\n.*?(?:^ {0,3}\1`*[ \t]*$|\Z)"
    + r"|^ {0,3}(~{3,})[^\n]*\n.*?(?:^ {0,3}\2~*[ \t]*$|\Z)"
    + r"|(`+)(?!`).+?(?<!`)\3(?!`)",
    re.MULTILINE | re.DOTALL,
)
# ![alt](path "title")
_INLINE_IMAGE: re.Pattern[str] = re.compile(r"(!\[[^\]]*\]\(\s*)(<[^>]*>|[^)\s]+)")
# <img src="path">, <img src='path'> and <img src=path>
_HTML_IMAGE: re.Pattern[str] = re.compile(
    r"(<img\b[^>]*?\bsrc\s*=\s*)(\"[^\"]*\"|'[^']*'|[^\s\"'=<>`]+)", re.IGNORECASE
)
# ![alt][label] and ![label][], which name a reference definition
_FULL_REFERENCE_IMAGE: re.Pattern[str] = re.compile(r"!\[([^\]]*)\]\[([^\]]*)\]")
# ![label], naming the definition of the same label
_SHORTCUT_REFERENCE_IMAGE: re.Pattern[str] = re.compile(r"!\[([^\]]+)\](?![\[(:])")
# [label]: path "title"
_DEFINITION: re.Pattern[str] = re.compile(r"^([ \t]{0,3}\[([^\]]+)\]:[ \t]*)(<[^>]*>|\S+)", re.MULTILINE)


@dataclass(frozen=True)
class ImageEmbedder:
    """
    Replaces relative image paths of a Markdown text with ``data:`` URLs of the images.

    Images written inline (``![alt](path)``), by reference (``![alt][label]`` with
    a ``[label]: path`` definition) and as HTML (``<img src="path">``) are
    embedded, with percent-encoded paths decoded. Only image files inside the
    root are embedded; other paths, such as web addresses or files outside the
    root, and everything inside code blocks and code spans, are left as written.

    Attributes
    ----------
    root : RootDirectory
        Directory images must be inside.
    """

    root: RootDirectory

    def embedded(self, markdown: str, base: Path) -> EmbeddedMarkdown:
        """
        Embed the images of a Markdown text.

        Parameters
        ----------
        markdown : str
            The text.
        base : Path
            Directory its relative paths start from.

        Returns
        -------
        EmbeddedMarkdown
            The text with the images it can embed replaced by ``data:`` URLs, and
            the image files it refers to.

        Raises
        ------
        OSError
            If an image exists but cannot be read.
        """
        images: dict[Path, FileStamp | None] = {}
        pieces: list[str] = []
        is_code: list[bool] = []
        position: int = 0
        for code in _CODE.finditer(markdown):
            pieces.extend((markdown[position : code.start()], code.group(0)))
            is_code.extend((False, True))
            position = code.end()
        pieces.append(markdown[position:])
        is_code.append(False)
        prose: str = "".join(piece for piece, is_code_piece in zip(pieces, is_code, strict=True) if not is_code_piece)
        labels: set[str] = {
            self._label(match.group(2) or match.group(1)) for match in _FULL_REFERENCE_IMAGE.finditer(prose)
        } | {self._label(match.group(1)) for match in _SHORTCUT_REFERENCE_IMAGE.finditer(prose)}
        text: str = "".join(
            piece if is_code_piece else self._embedded_prose(piece, base, labels, images)
            for piece, is_code_piece in zip(pieces, is_code, strict=True)
        )
        return EmbeddedMarkdown(text=text, images=images)

    def _embedded_prose(self, prose: str, base: Path, labels: set[str], images: dict[Path, FileStamp | None]) -> str:
        def target(match: re.Match[str], written: str, wrap: Callable[[str], str]) -> str:
            url: str | None = self._url_of(written, base, images)
            return match.group(0) if url is None else match.group(1) + wrap(url)

        def definition(match: re.Match[str]) -> str:
            if self._label(match.group(2)) not in labels:
                return match.group(0)
            return target(match, match.group(3).removeprefix("<").removesuffix(">"), str)

        def html(match: re.Match[str]) -> str:
            written: str = match.group(2)
            is_quoted: bool = written[0] in "\"'"
            quote: str = written[0] if is_quoted else '"'
            return target(match, written[1:-1] if is_quoted else written, lambda url: quote + url + quote)

        inline: str = _INLINE_IMAGE.sub(
            lambda match: target(match, match.group(2).removeprefix("<").removesuffix(">"), str), prose
        )
        return _HTML_IMAGE.sub(html, _DEFINITION.sub(definition, inline))

    def _url_of(self, written: str, base: Path, images: dict[Path, FileStamp | None]) -> str | None:
        if ":" in written or written.startswith(("/", "#")):
            return None
        file: Path = (base / unquote(written)).resolve()
        media_type: str | None = _MEDIA_TYPES.get(file.suffix.lower())
        if media_type is None or not self.root.holds(file):
            return None
        # The stamp is taken before reading, so an image changing in between is embedded again next time.
        stamp: FileStamp | None = FileStamp.from_path(file)
        images[file] = stamp
        if stamp is None or not file.is_file():
            return None
        return f"data:{media_type};base64,{base64.b64encode(file.read_bytes()).decode('ascii')}"

    @staticmethod
    def _label(label: str) -> str:
        return " ".join(label.split()).casefold()
