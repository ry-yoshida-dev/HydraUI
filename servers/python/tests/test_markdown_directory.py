import base64
import os
from pathlib import Path

import pytest

from hydra_ui_server.explanations import MarkdownDirectory

PIXEL: bytes = b"\x89PNG\r\n\x1a\n"
URL: str = f"data:image/png;base64,{base64.b64encode(PIXEL).decode('ascii')}"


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
    assert MarkdownDirectory(docs).read_for("detector/yolo.yaml") == "# YOLO\n"
    assert MarkdownDirectory(docs).read_for("detector/ssd.yaml") is None


def test_images_inside_the_directory_are_embedded(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    (docs / "detector" / "yolo.md").write_text(
        '![IoU](images/iou.png "overlap")\n<img src="images/iou.png" width="200">\n', encoding="utf-8"
    )
    assert MarkdownDirectory(docs).read_for("detector/yolo.yaml") == (
        f'![IoU]({URL} "overlap")\n<img src="{URL}" width="200">\n'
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
    assert MarkdownDirectory(docs).read_for("detector/yolo.yaml") == text


def test_paths_leading_out_of_the_directory_are_not_read(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    (tmp_path / "outside.md").write_text("# outside\n", encoding="utf-8")
    assert MarkdownDirectory(docs).read_for("../outside.yaml") is None
    with pytest.raises(ValueError, match="relative path"):
        MarkdownDirectory(docs).read_for("detector/yolo.md")


def test_the_root_must_be_a_directory(tmp_path: Path) -> None:
    with pytest.raises(NotADirectoryError):
        MarkdownDirectory(tmp_path / "none")


def test_links_out_of_the_directory_are_not_followed(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    (tmp_path / "outside.md").write_text("# outside\n", encoding="utf-8")
    (docs / "detector" / "ssd.md").symlink_to(tmp_path / "outside.md")
    (docs / "detector" / "images" / "linked.png").symlink_to(tmp_path / "secret.png")
    (docs / "detector" / "yolo.md").write_text("![linked](images/linked.png)\n", encoding="utf-8")
    assert MarkdownDirectory(docs).read_for("detector/ssd.yaml") is None
    assert MarkdownDirectory(docs).read_for("detector/yolo.yaml") == "![linked](images/linked.png)\n"


def test_images_written_every_way_are_embedded_but_not_inside_code(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    (docs / "detector" / "images" / "two words.png").write_bytes(PIXEL)
    text: str = (
        "<img src=images/iou.png width=200>\n"
        "![spaced](images/two%20words.png)\n"
        "![IoU][overlap] and ![overlap]\n"
        '[Overlap]: images/iou.png "overlap"\n'
        "[link]: images/iou.png\n"
        "`![code](images/iou.png)`\n"
        "```markdown\n![fenced](images/iou.png)\n``` not closed\n![still fenced](images/iou.png)\n````\n"
        "~~~\n![tilde](images/iou.png)\n~~~\n![after](images/iou.png)\n"
    )
    (docs / "detector" / "yolo.md").write_text(text, encoding="utf-8")
    assert MarkdownDirectory(docs).read_for("detector/yolo.yaml") == (
        f'<img src="{URL}" width=200>\n'
        f"![spaced]({URL})\n"
        "![IoU][overlap] and ![overlap]\n"
        f'[Overlap]: {URL} "overlap"\n'
        "[link]: images/iou.png\n"
        "`![code](images/iou.png)`\n"
        "```markdown\n![fenced](images/iou.png)\n``` not closed\n![still fenced](images/iou.png)\n````\n"
        f"~~~\n![tilde](images/iou.png)\n~~~\n![after]({URL})\n"
    )


def test_explanations_are_read_again_only_after_they_or_their_images_change(tmp_path: Path) -> None:
    docs: Path = make_docs(tmp_path)
    markdown: Path = docs / "detector" / "yolo.md"
    image: Path = docs / "detector" / "images" / "iou.png"
    markdown.write_text("![IoU](images/iou.png)\n", encoding="utf-8")
    directory: MarkdownDirectory = MarkdownDirectory(docs)
    first: str | None = directory.read_for("detector/yolo.yaml")
    assert first == f"![IoU]({URL})\n"
    assert directory.read_for("detector/yolo.yaml") is first

    status: os.stat_result = image.stat()
    image.write_bytes(PIXEL + b"!")
    os.utime(image, ns=(status.st_atime_ns, status.st_mtime_ns + 1_000_000))
    changed: str = f"data:image/png;base64,{base64.b64encode(PIXEL + b'!').decode('ascii')}"
    assert directory.read_for("detector/yolo.yaml") == f"![IoU]({changed})\n"

    status = markdown.stat()
    markdown.write_text("![none](images/none.png)\n", encoding="utf-8")
    os.utime(markdown, ns=(status.st_atime_ns, status.st_mtime_ns + 1_000_000))
    assert directory.read_for("detector/yolo.yaml") == "![none](images/none.png)\n"
    (docs / "detector" / "images" / "none.png").write_bytes(PIXEL)
    assert directory.read_for("detector/yolo.yaml") == f"![none]({URL})\n"
