"""Embedding of the images a Markdown text refers to."""

from __future__ import annotations

import base64
import re
from pathlib import Path

_MEDIA_TYPES: dict[str, str] = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
}
# ![alt](path "title") and <img src="path">, the two ways Markdown refers to an image.
_MARKDOWN_IMAGE: re.Pattern[str] = re.compile(r"(!\[[^\]]*\]\(\s*)(<[^>]+>|[^)\s]+)")
_HTML_IMAGE: re.Pattern[str] = re.compile(r"(<img\b[^>]*?\bsrc\s*=\s*)(\"[^\"]*\"|'[^']*')", re.IGNORECASE)


class ImageEmbedder:
    """
    Replaces relative image paths of a Markdown text with ``data:`` URLs of the images.

    Only image files inside the root are embedded; other paths, such as web
    addresses or files outside the root, are left as written.

    Parameters
    ----------
    root : Path
        Directory images must be inside, resolved.
    """

    def __init__(self, root: Path) -> None:
        self._root: Path = root

    def embedded(self, markdown: str, base: Path) -> str:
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
        str
            The text with the images it can embed replaced by ``data:`` URLs.
        """
        with_markdown_images: str = _MARKDOWN_IMAGE.sub(
            lambda match: match.group(1) + self._url_of(match.group(2).strip("<>"), base, match.group(2)),
            markdown,
        )
        return _HTML_IMAGE.sub(
            lambda match: match.group(1) + '"' + self._url_of(match.group(2)[1:-1], base, match.group(2)[1:-1]) + '"',
            with_markdown_images,
        )

    def _url_of(self, path: str, base: Path, written: str) -> str:
        if ":" in path or path.startswith(("/", "#")):
            return written
        file: Path = (base / path).resolve()
        media_type: str | None = _MEDIA_TYPES.get(file.suffix.lower())
        if media_type is None or not file.is_relative_to(self._root) or not file.is_file():
            return written
        return f"data:{media_type};base64,{base64.b64encode(file.read_bytes()).decode('ascii')}"
