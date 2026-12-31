import base64
from pathlib import Path

from hydra_ui_server.directory import FileStamp, RootDirectory
from hydra_ui_server.explanations import ImageEmbedder

PIXEL: bytes = b"GIF89a"
URL: str = f"data:image/gif;base64,{base64.b64encode(PIXEL).decode('ascii')}"


def make_root(tmp_path: Path) -> Path:
    root: Path = (tmp_path / "docs").resolve()
    (root / "images").mkdir(parents=True)
    (root / "images" / "a b.gif").write_bytes(PIXEL)
    (tmp_path / "outside.gif").write_bytes(PIXEL)
    return root


def test_images_written_every_way_are_embedded(tmp_path: Path) -> None:
    root: Path = make_root(tmp_path)
    markdown: str = "![a](images/a%20b.gif)\n![b][pic]\n![pic]\n<img src='images/a b.gif'>\n\n[pic]: <images/a b.gif>\n"
    embedded: str = ImageEmbedder(RootDirectory(root)).embedded(markdown, root).text
    assert embedded == f"![a]({URL})\n![b][pic]\n![pic]\n<img src='{URL}'>\n\n[pic]: {URL}\n"


def test_code_outside_paths_and_unknown_types_are_left_as_written(tmp_path: Path) -> None:
    root: Path = make_root(tmp_path)
    markdown: str = (
        "`![a](images/a%20b.gif)`\n```\n![a](images/a%20b.gif)\n```\n"
        + "![o](../outside.gif)\n![w](https://example.com/a.gif)\n![t](notes.txt)\n"
    )
    assert ImageEmbedder(RootDirectory(root)).embedded(markdown, root).text == markdown


def test_the_images_referred_to_are_reported_with_their_stamps(tmp_path: Path) -> None:
    root: Path = make_root(tmp_path)
    image: Path = root / "images" / "a b.gif"
    embedded = ImageEmbedder(RootDirectory(root)).embedded("![a](images/a%20b.gif)\n![m](missing.png)\n", root)
    assert embedded.images == {image: FileStamp.from_path(image), root / "missing.png": None}
    assert embedded.is_current()
    (root / "missing.png").write_bytes(PIXEL)
    assert not embedded.is_current()
