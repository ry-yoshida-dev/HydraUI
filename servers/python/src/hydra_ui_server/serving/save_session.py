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
from .file_messages import FileMessages
from .file_watch import FileWatch
from .shielded_work import ShieldedWork


class SaveSession:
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
    watch : FileWatch
        Watch of the config directory, whose lock saves hold.
    clients : ConnectedClients
        Clients told of each save.
    encoder : ResponseEncoder
        Writes the ``changed`` and ``failed`` messages.
    file_messages : FileMessages
        Writes the ``file`` message answering a save.
    work : ShieldedWork
        Runs each save to its end.
    """

    def __init__(
        self,
        directory: DirectoryFiles,
        editor: FileEditor,
        watch: FileWatch,
        clients: ConnectedClients,
        encoder: ResponseEncoder,
        file_messages: FileMessages,
        work: ShieldedWork,
    ) -> None:
        self._directory: DirectoryFiles = directory
        self._editor: FileEditor = editor
        self._watch: FileWatch = watch
        self._clients: ConnectedClients = clients
        self._encoder: ResponseEncoder = encoder
        self._file_messages: FileMessages = file_messages
        self._work: ShieldedWork = work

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
        return await self._work.run(self._save(connection, request))

    async def _save(self, connection: ServerConnection, request: EditRequest) -> str:
        async with self._watch.lock:
            await self._watch.announce_changes()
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
        return await asyncio.to_thread(self._file_messages.edited, request.request_id, request.path, text)

    def _write(self, request: EditRequest) -> str:
        text: str = self._directory.read(request.path)
        edited: str = self._editor.edited(request.path, text, request.revision, request.edits)
        self._directory.write(request.path, edited, text)
        self._watch.note(request.path)
        return edited
