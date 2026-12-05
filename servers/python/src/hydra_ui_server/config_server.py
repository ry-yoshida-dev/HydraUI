"""WebSocket server editing a Hydra config from the browser."""

from __future__ import annotations

import asyncio
import http
import logging
import re
import sys
from collections.abc import Awaitable, Coroutine, Sequence
from pathlib import Path

from websockets.asyncio.server import Server, ServerConnection, broadcast, serve
from websockets.exceptions import ConnectionClosed
from websockets.http11 import Request, Response
from websockets.typing import Origin

from .access.token import AccessToken
from .composition.config_composer import ConfigComposer
from .composition.error import CompositionError
from .composition.result import Composition
from .directory.file_change_watcher import FileChangeWatcher
from .directory.files import ConfigDirectory
from .document.encoder import DocumentEncoder
from .editing.file_edit_error import FileEditError
from .editing.file_editor import FileEditor
from .editing.file_entry import FileEntry
from .editing.scope import EditScope
from .editing.yaml_content import YamlContent
from .explanations.markdown_directory import MarkdownDirectory
from .protocol.compose_request import ComposeRequest
from .protocol.edit_request import EditRequest
from .protocol.error import ProtocolError
from .protocol.file_request import FileRequest
from .protocol.file_snapshot import FileSnapshot
from .protocol.request_decoder import RequestDecoder
from .protocol.response_encoder import ResponseEncoder

LOGGER: logging.Logger = logging.getLogger(__name__)

LOCAL_ORIGINS: tuple[re.Pattern[str] | None, ...] = (
    re.compile(r"https?://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?"),
    None,
)
"""Pages served from this machine, and clients sending no ``Origin`` such as scripts."""


class ConfigServer:
    """
    WebSocket server of ``spec/config-protocol.md`` for HydraUI.

    Lets HydraUI compose a config directory as its files are written, and read and
    edit its YAML files. Edits of a file are written to it at once; the
    application reads the files itself, whenever its design calls for it.

    Parameters
    ----------
    config_dir : Path | str
        Directory holding the primary config and the group directories.
    config_name : str
        Name of the primary config, without ``.yaml``.
    host : str
        Interface to listen on; ``0.0.0.0`` or ``::`` listen on every interface.
    port : int
        Port to listen on; 0 picks a free port.
    allowed_origins : Sequence[Origin | re.Pattern[str] | None]
        Pages allowed to connect, matched against the ``Origin`` header; ``None``
        admits clients that send none. Browsers let any page open WebSockets to
        this machine, so keep this as narrow as the pages embedding HydraUI.
    version_base : str
        Hydra version whose defaults the composition follows.
    file_poll_interval : float
        Seconds between checks of the config directory for files changed by
        other programs, while clients are connected.
    access_token : str | None
        Secret clients must pass as the ``token`` query parameter, such as one
        the application also hands to the page embedding HydraUI; ``None``
        generates one, see :attr:`access_token` and :meth:`client_url`.
    edit_scope : EditScope
        Edits clients may make. ``VALUES`` lets them change values and choose
        other options but not add or remove keys or references, as when handing
        the config to people who should tune it without changing its shape.
    docs_dir : Path | str | None
        Directory of Markdown files explaining the config files, shown beside their
        keys: ``detector/yolo.md`` explains ``detector/yolo.yaml``. ``None`` shows none.

    Raises
    ------
    ValueError
        If ``port`` is out of range, ``config_name`` is empty,
        ``file_poll_interval`` is not positive or ``access_token`` is empty.
    NotADirectoryError
        If ``config_dir`` or ``docs_dir`` is not a directory.
    CompositionError
        If the config does not compose.
    """

    def __init__(
        self,
        config_dir: Path | str,
        config_name: str,
        host: str = "localhost",
        port: int = 8766,
        allowed_origins: Sequence[Origin | re.Pattern[str] | None] = LOCAL_ORIGINS,
        version_base: str = "1.3",
        file_poll_interval: float = 1.0,
        access_token: str | None = None,
        edit_scope: EditScope = EditScope.FULL,
        docs_dir: Path | str | None = None,
    ) -> None:
        if not 0 <= port <= 65535:
            raise ValueError(f"port must be between 0 and 65535, given: {port}")
        if not file_poll_interval > 0:
            raise ValueError(f"file_poll_interval must be positive, given: {file_poll_interval}")
        self._directory: ConfigDirectory = ConfigDirectory(Path(config_dir))
        self._composer: ConfigComposer = ConfigComposer(self._directory, config_name, version_base)
        self._host: str = host
        self._port: int = port
        self._allowed_origins: Sequence[Origin | re.Pattern[str] | None] = allowed_origins
        self._access_token: AccessToken = AccessToken(access_token)
        self._edit_scope: EditScope = edit_scope
        self._docs: MarkdownDirectory | None = None if docs_dir is None else MarkdownDirectory(Path(docs_dir))
        self._decoder: RequestDecoder = RequestDecoder()
        self._encoder: ResponseEncoder = ResponseEncoder()
        self._document_encoder: DocumentEncoder = DocumentEncoder()
        self._connections: set[ServerConnection] = set()
        self._watcher: FileChangeWatcher = FileChangeWatcher(self._directory)
        self._file_poll_interval: float = file_poll_interval
        self._watch: asyncio.Task[None] | None = None
        self._file_editor: FileEditor = FileEditor(edit_scope, self._composer)
        self._edit_lock: asyncio.Lock = asyncio.Lock()
        self._shielded_tasks: set[asyncio.Task[object]] = set()
        # Fails at start rather than on the first connection if the config does not compose.
        self._composer.compose()

    @property
    def access_token(self) -> str:
        """Secret clients pass as the ``token`` query parameter to connect."""
        return self._access_token.value

    def client_url(self, server: Server) -> str:
        """
        WebSocket URL a page connects to, carrying the access token.

        Parameters
        ----------
        server : Server
            The running server.

        Returns
        -------
        str
            The URL, such as ``ws://localhost:8766/?token=...``; a server listening on
            every interface is reached at ``localhost``.
        """
        host: str = "localhost" if self._host in ("", "0.0.0.0", "::") else self._host
        authority: str = f"[{host}]" if ":" in host else host
        return f"ws://{authority}:{self.port_of(server)}/?{AccessToken.QUERY_PARAMETER}={self.access_token}"

    def run(self) -> None:
        """Serve until interrupted; blocks the calling thread."""
        asyncio.run(self.serve_forever())

    async def serve_forever(self) -> None:
        """
        Serve until the task is cancelled, as when sharing an event loop with other servers.

        Prints the URL pages connect to, token included, to standard error at start.
        """
        async with self.start() as server:
            print(f"Config server listening; pages connect to {self.client_url(server)}", file=sys.stderr)
            await server.serve_forever()

    def start(self) -> Server:
        """
        Create the listening server without blocking.

        Returns
        -------
        Server
            Server to enter with ``async with``; it listens until the block exits.
        """
        return serve(self._handle, self._host, self._port, origins=self._allowed_origins, process_request=self._admit)

    @staticmethod
    def port_of(server: Server) -> int:
        """
        Port a running server listens on, as after starting on port 0.

        Parameters
        ----------
        server : Server
            The running server.

        Returns
        -------
        int
            The port.

        Raises
        ------
        RuntimeError
            If the server has no listening socket.
        """
        for socket in server.sockets:
            return int(socket.getsockname()[1])
        raise RuntimeError("The server has no listening socket")

    def _admit(self, connection: ServerConnection, request: Request) -> Response | None:
        if self._access_token.admits(request.path):
            return None
        return connection.respond(http.HTTPStatus.UNAUTHORIZED, "A valid token query parameter is required\n")

    async def _handle(self, connection: ServerConnection) -> None:
        self._connections.add(connection)
        if self._watch is None:
            self._watch = asyncio.create_task(self._watch_files())
        responses: set[asyncio.Task[None]] = set()
        try:
            # Composed for each client, since the files may have changed since the server started.
            await connection.send(await self._answered(None, self._compose(None)))
            async for message in connection:
                response: asyncio.Task[None] = asyncio.create_task(self._respond(connection, message))
                responses.add(response)
                response.add_done_callback(responses.discard)
        except ConnectionClosed:
            return
        finally:
            self._connections.discard(connection)
            if not self._connections:
                self._stop_watching()
            for response in responses:
                response.cancel()

    async def _respond(self, connection: ServerConnection, message: str | bytes) -> None:
        if isinstance(message, bytes):
            await self._send(connection, self._encoder.failed(None, "Requests must be text messages"))
            return
        try:
            request: ComposeRequest | FileRequest | EditRequest = self._decoder.decode(message)
        except ProtocolError as error:
            await self._send(connection, self._encoder.failed(error.request_id, str(error)))
            return
        answer: Awaitable[str]
        match request:
            case FileRequest():
                answer = self._read(request)
            case EditRequest():
                answer = self._edit(connection, request)
            case ComposeRequest():
                answer = self._compose(request.request_id)
        await self._send(connection, await self._answered(request.request_id, answer))

    async def _answered(self, request_id: int | None, answer: Awaitable[str]) -> str:
        try:
            return await answer
        except Exception:
            # Every request is answered: a failure no handler expects is logged and reported instead of leaving the
            # client waiting.
            LOGGER.exception("Could not answer request %s", request_id)
            return self._encoder.failed(request_id, "The server could not answer this request; its log tells why")

    async def _compose(self, request_id: int | None) -> str:
        return await asyncio.to_thread(self._composed_message, request_id)

    def _composed_message(self, request_id: int | None) -> str:
        try:
            composition: Composition = self._composer.compose()
        except CompositionError as error:
            return self._encoder.failed(request_id, str(error))
        return self._encoder.composed(request_id, self._document_encoder.encode(composition))

    async def _read(self, request: FileRequest) -> str:
        try:
            text: str = await asyncio.to_thread(self._directory.read, request.path)
        except (OSError, UnicodeDecodeError) as error:
            return self._encoder.failed(request.request_id, f"Could not read {request.path}: {error}")
        return await asyncio.to_thread(self._file_message, request.request_id, request.path, text, True)

    async def _edit(self, connection: ServerConnection, request: EditRequest) -> str:
        # Once started, a save runs to its end and is announced even if the client leaves meanwhile, and the lock is
        # held until the file is written.
        return await self._shielded(self._save(connection, request))

    async def _save(self, connection: ServerConnection, request: EditRequest) -> str:
        async with self._edit_lock:
            # Changes made elsewhere before this edit reach every client, the editor included.
            await self._announce_changes()
            try:
                text: str = await asyncio.to_thread(self._write, request)
            except FileEditError as error:
                return self._encoder.failed(request.request_id, f"Could not edit {request.path}: {error}")
            except (OSError, UnicodeDecodeError) as error:
                return self._encoder.failed(request.request_id, f"Could not save {request.path}: {error}")
            broadcast(self._connections - {connection}, self._encoder.changed((request.path,)))
        return await asyncio.to_thread(self._file_message, request.request_id, request.path, text, False)

    def _write(self, request: EditRequest) -> str:
        text: str = self._directory.read(request.path)
        edited: str = self._file_editor.edited(request.path, text, request.revision, request.edits)
        self._directory.write(request.path, edited)
        self._watcher.note(request.path)
        return edited

    async def _shielded[ResultT](self, work: Coroutine[None, None, ResultT]) -> ResultT:
        # The task is kept until done, so that cancelling the caller neither cancels nor loses it.
        task: asyncio.Task[ResultT] = asyncio.create_task(work)
        self._shielded_tasks.add(task)
        task.add_done_callback(self._finish_shielded)
        return await asyncio.shield(task)

    def _finish_shielded(self, task: asyncio.Task[object]) -> None:
        self._shielded_tasks.discard(task)
        error: BaseException | None = None if task.cancelled() else task.exception()
        if error is not None:
            LOGGER.error("Work the server finished for a client failed", exc_info=error)

    def _stop_watching(self) -> None:
        if self._watch is not None:
            self._watch.cancel()
            self._watch = None

    async def _announce_changes(self) -> None:
        paths: tuple[str, ...] = await asyncio.to_thread(self._watcher.changes)
        if paths:
            broadcast(self._connections, self._encoder.changed(paths))

    async def _watch_files(self) -> None:
        while True:
            await asyncio.sleep(self._file_poll_interval)
            # Stopping the watch while a check runs lets the check finish, so the watcher's state is not left half
            # updated by a thread still running.
            await self._shielded(self._check_files())

    async def _check_files(self) -> None:
        async with self._edit_lock:
            try:
                await self._announce_changes()
            except Exception:
                # One failed check, as of a file that cannot be read, must not stop the checks that follow.
                LOGGER.exception("Could not check the config directory for changed files")

    def _file_message(self, request_id: int, path: str, text: str, is_doc_included: bool) -> str:
        try:
            entries: tuple[FileEntry, ...] | None = YamlContent(text).entries()
        except FileEditError:
            entries = None
        snapshot: FileSnapshot = FileSnapshot(
            path=path,
            text=text,
            revision=YamlContent.revision_of(text),
            entries=entries,
            edit_scope=self._edit_scope,
            doc=self._doc_of(path) if is_doc_included else None,
            is_doc_included=is_doc_included,
        )
        return self._encoder.file(request_id, snapshot)

    def _doc_of(self, path: str) -> str | None:
        if self._docs is None:
            return None
        try:
            return self._docs.read_for(path)
        except (OSError, UnicodeDecodeError) as error:
            # The file is still served; only its explanation is missing.
            LOGGER.warning("Could not read the explanation of %s: %s", path, error)
            return None

    @staticmethod
    async def _send(connection: ServerConnection, message: str) -> None:
        try:
            await connection.send(message)
        except ConnectionClosed:
            return
