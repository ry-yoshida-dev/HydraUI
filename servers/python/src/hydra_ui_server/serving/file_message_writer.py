"""The ``file`` messages answering reads and edits."""

from __future__ import annotations

import logging
from dataclasses import dataclass

from ..editing.file_entry import FileEntry
from ..editing.invalid_yaml_error import InvalidYamlError
from ..editing.scope import EditScope
from ..editing.yaml_content import YamlContent
from ..explanations.markdown_directory import MarkdownDirectory
from ..protocol.file_snapshot import FileSnapshot
from ..protocol.response_encoder import ResponseEncoder

LOGGER: logging.Logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class FileMessageWriter:
    """
    Writes the ``file`` message of a config file as it now is, reading its keys and its explanation for it.

    Attributes
    ----------
    encoder : ResponseEncoder
        Writes the messages.
    edit_scope : EditScope
        Edits the server accepts, named in each message.
    docs : MarkdownDirectory | None
        Explanations of the config files, or ``None`` if the server has none.
    """

    encoder: ResponseEncoder
    edit_scope: EditScope
    docs: MarkdownDirectory | None

    def read(self, request_id: int, path: str, text: str) -> str:
        """
        Answer a read request, with the file's explanation.

        Parameters
        ----------
        request_id : int
            Identifier of the request.
        path : str
            Path of the file relative to the config directory.
        text : str
            Text of the file.

        Returns
        -------
        str
            The message.
        """
        return self.encoder.read_file(request_id, self._snapshot(path, text), self._doc_of(path))

    def edited(self, request_id: int, path: str, text: str) -> str:
        """
        Answer an edit request, without the explanation, which edits do not change.

        Parameters
        ----------
        request_id : int
            Identifier of the request.
        path : str
            Path of the file relative to the config directory.
        text : str
            Text of the file as saved.

        Returns
        -------
        str
            The message.
        """
        return self.encoder.edited_file(request_id, self._snapshot(path, text))

    def _snapshot(self, path: str, text: str) -> FileSnapshot:
        # Parsing is the only test of whether a text is YAML, so a file that is not is told by the parse failing.
        try:
            entries: tuple[FileEntry, ...] | None = YamlContent(text).entries()
        except InvalidYamlError:
            # A file that is not YAML is still shown as text, and cannot be edited key by key.
            entries = None
        return FileSnapshot(
            path=path,
            text=text,
            revision=YamlContent.revision_of(text),
            entries=entries,
            edit_scope=self.edit_scope,
        )

    def _doc_of(self, path: str) -> str | None:
        if self.docs is None:
            return None
        try:
            return self.docs.read_for(path)
        except (OSError, UnicodeDecodeError) as error:
            # The file is still served; only its explanation is missing.
            LOGGER.warning("Could not read the explanation of %s: %s", path, error)
            return None
