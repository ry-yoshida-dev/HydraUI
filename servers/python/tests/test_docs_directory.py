import base64
from pathlib import Path

import pytest

from hydra_ui_server import DocsDirectory

PIXEL: bytes = b"\x89PNG\r\n\x1a\n"


def make_docs(tmp_path: Path) -> Path:
    docs: Path = tmp_path / "docs"
    (docs / "detector" / "images").mkdir(parents=True)
    (docs / "detector" / "images" / "iou.png").write_bytes(PIXEL)
    (docs / "detector" / "images" / "notes.txt").write_text("text", encoding="utf-8")
    (tmp_path / "secret.png").write_bytes(PIXEL)
    return docs


def test_the_explanation_of_a_file_is_the_markdown_file_of_the_same_path(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    (docs / "detector" / "yolo.md").write_text("# YOLO\n", encoding="utf-8")
    assert DocsDirectory(docs).read_for("detector/yolo.yaml") == "# YOLO\n"
    assert DocsDirectory(docs).read_for("detector/ssd.yaml") is None


def test_images_inside_the_directory_are_embedded(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    (docs / "detector" / "yolo.md").write_text(
        '![IoU](images/iou.png "overlap")\n<img src="images/iou.png" width="200">\n', encoding="utf-8"
    )
    url: str = f"data:image/png;base64,{base64.b64encode(PIXEL).decode('ascii')}"
    assert DocsDirectory(docs).read_for("detector/yolo.yaml") == (
        f'![IoU]({url} "overlap")\n<img src="{url}" width="200">\n'
    )


def test_other_paths_are_left_as_written(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    text: str = (
        "![web](https://example.com/a.png)\n"
        "![outside](../../secret.png)\n"
        "![missing](images/none.png)\n"
        "![not an image](images/notes.txt)\n"
    )
    (docs / "detector" / "yolo.md").write_text(text, encoding="utf-8")
    assert DocsDirectory(docs).read_for("detector/yolo.yaml") == text


def test_paths_leading_out_of_the_directory_are_not_read(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    (tmp_path / "outside.md").write_text("# outside\n", encoding="utf-8")
    assert DocsDirectory(docs).read_for("../outside.yaml") is None
    with pytest.raises(ValueError, match="relative path"):
        DocsDirectory(docs).read_for("detector/yolo.md")


def test_the_root_must_be_a_directory(tmp_path: Path) -> None:
    with pytest.raises(NotADirectoryError):
        DocsDirectory(tmp_path / "none")
