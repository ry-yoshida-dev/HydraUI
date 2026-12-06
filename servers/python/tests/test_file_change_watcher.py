import os
import shutil
from pathlib import Path

from hydra_ui_server.directory import DirectoryFiles, FileChangeWatcher

CONFIG_DIR: Path = Path(__file__).parent / "conf"


def watcher_of(tmp_path: Path) -> tuple[Path, FileChangeWatcher]:
    config_dir: Path = tmp_path / "conf"
    shutil.copytree(CONFIG_DIR, config_dir)
    return config_dir, FileChangeWatcher(DirectoryFiles(config_dir))


def test_nothing_changed_reports_nothing(tmp_path: Path) -> None:
    _, watcher = watcher_of(tmp_path)
    assert watcher.changes() == ()


def test_added_removed_and_edited_files_are_reported_once(tmp_path: Path) -> None:
    config_dir, watcher = watcher_of(tmp_path)
    vit: Path = config_dir / "model" / "vit.yaml"
    status: os.stat_result = vit.stat()
    vit.write_text(vit.read_text(encoding="utf-8") + "extra: 1\n", encoding="utf-8")
    os.utime(vit, ns=(status.st_atime_ns, status.st_mtime_ns + 1_000_000))
    (config_dir / "model" / "bert.yaml").write_text("name: bert\n", encoding="utf-8")
    (config_dir / "optimizer" / "sgd.yaml").unlink()
    assert watcher.changes() == ("model/bert.yaml", "model/vit.yaml", "optimizer/sgd.yaml")
    assert watcher.changes() == ()


def test_noted_files_are_not_reported(tmp_path: Path) -> None:
    config_dir, watcher = watcher_of(tmp_path)
    (config_dir / "model" / "bert.yaml").write_text("name: bert\n", encoding="utf-8")
    watcher.note("model/bert.yaml")
    assert watcher.changes() == ()


def test_a_reset_takes_the_files_as_they_are_without_reporting_them(tmp_path: Path) -> None:
    config_dir, watcher = watcher_of(tmp_path)
    (config_dir / "model" / "bert.yaml").write_text("name: bert\n", encoding="utf-8")
    watcher.reset()
    assert watcher.changes() == ()
    (config_dir / "model" / "gpt.yaml").write_text("name: gpt\n", encoding="utf-8")
    assert watcher.changes() == ("model/gpt.yaml",)
