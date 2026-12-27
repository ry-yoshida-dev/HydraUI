"""Saving the edits clients make to the config files."""

from __future__ import annotations

import asyncio

from websockets.asyncio.server import ServerConnection

from ..directory.concurrent_change_error import ConcurrentChangeError
from ..directory.files import DirectoryFiles
from ..editing.error import FileEditError
from ..editing.invalid_yaml_error import InvalidYamlError
from ..editing.save import FileEditor
from ..protocol.edit_request import EditRequest
from ..protocol.response_encoder import ResponseEncoder
from .connected_clients import ConnectedClients
from .file_change_announcer import FileChangeAnnouncer
from .file_message_writer import FileMessageWriter
from .shielded_runner import ShieldedRunner


class EditSaver:
    """
    Makes the edits of each ``edit`` request and saves them, one save at a time.

    Once started, a save runs to its end and is announced to the other clients even
    if its client leaves meanwhile. Changes other programs made before it are
    announced first, to every client.

    Parameters
    ----------
    directory : DirectoryFiles
        Files that are read and written.
    editor : FileEditor
        Makes the edits, refusing those the server does not allow.
    announcer : FileChangeAnnouncer
        Announcer of changes in the config directory, whose lock saves hold.
    clients : ConnectedClients
        Clients told of each save.
    encoder : ResponseEncoder
        Writes the ``changed`` and ``failed`` messages.
    file_message_writer : FileMessageWriter
        Writes the ``file`` message answering a save.
    runner : ShieldedRunner
        Runs each save to its end.
    """

    def __init__(
        self,
        directory: DirectoryFiles,
        editor: FileEditor,
        announcer: FileChangeAnnouncer,
        clients: ConnectedClients,
        encoder: ResponseEncoder,
        file_message_writer: FileMessageWriter,
        runner: ShieldedRunner,
    ) -> None:
        self._directory: DirectoryFiles = directory
        self._editor: FileEditor = editor
        self._announcer: FileChangeAnnouncer = announcer
        self._clients: ConnectedClients = clients
        self._encoder: ResponseEncoder = encoder
        self._file_message_writer: FileMessageWriter = file_message_writer
        self._runner: ShieldedRunner = runner

    async def save(self, connection: ServerConnection, request: EditRequest) -> str:
        """
        Make and save the edits of a request.

        Parameters
        ----------
        connection : ServerConnection
            Client that sent the request, which is not told of the change as the others are.
        request : EditRequest
            The request.

        Returns
        -------
        str
            The ``file`` message of the file as saved, or a ``failed`` message telling why nothing was saved.
        """
        return await self._runner.run(self._save(connection, request))

    async def _save(self, connection: ServerConnection, request: EditRequest) -> str:
        async with self._announcer.lock:
            await self._announcer.announce_changes()
            try:
                text: str = await asyncio.to_thread(self._write, request)
            except (FileEditError, InvalidYamlError) as error:
                return self._encoder.failed(request.request_id, f"Could not edit {request.path}: {error}")
            except ConcurrentChangeError as error:
                return self._encoder.failed(
                    request.request_id,
                    f"Could not save {request.path}: {error}; open it again to see what it holds now",
                )
            except (OSError, UnicodeDecodeError) as error:
                return self._encoder.failed(request.request_id, f"Could not save {request.path}: {error}")
            self._clients.broadcast(self._encoder.changed((request.path,)), excluded=connection)
        return await asyncio.to_thread(self._file_message_writer.edited, request.request_id, request.path, text)

    def _write(self, request: EditRequest) -> str:
        text: str = self._directory.read(request.path)
        edited: str = self._editor.edited(request.path, text, request.revision, request.edits)
        self._directory.write(request.path, edited, text)
        self._announcer.note(request.path)
        return edited
