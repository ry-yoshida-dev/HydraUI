"""WebSocket server editing a Hydra config from the browser."""

from __future__ import annotations

import asyncio
import http
import logging
import re
import sys
from collections.abc import Awaitable, Sequence
from pathlib import Path

from websockets.asyncio.server import Server, ServerConnection, serve
from websockets.exceptions import ConnectionClosed
from websockets.http11 import Request, Response
from websockets.typing import Origin

from .access.token import AccessToken
from .composition.error import CompositionError
from .composition.primary_config import ConfigComposer
from .composition.result import CompositionResult
from .directory.file_change_watcher import FileChangeWatcher
from .directory.files import DirectoryFiles
from .document.encoder import DocumentEncoder
from .editing.save import FileEditor
from .editing.scope import EditScope
from .explanations.markdown_directory import MarkdownDirectory
from .protocol.compose_request import ComposeRequest
from .protocol.edit_request import EditRequest
from .protocol.error import ProtocolError
from .protocol.file_request import FileRequest
from .protocol.request_decoder import RequestDecoder
from .protocol.response_encoder import ResponseEncoder
from .serving.connected_clients import ConnectedClients
from .serving.edit_saver import EditSaver
from .serving.file_change_announcer import FileChangeAnnouncer
from .serving.file_message_writer import FileMessageWriter
from .serving.free_port_finder import FreePortFinder
from .serving.listen_host import ListenHost
from .serving.shielded_runner import ShieldedRunner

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
        Port to listen on; 0 picks one free on every address ``host`` stands for.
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
        Whoever holds it reads the composed config, which resolves
        interpolations, so with the ``FULL`` scope a client can read the
        server's environment by writing ``${oc.env:NAME}`` into a file.
    edit_scope : EditScope
        Edits clients may make. ``VALUES`` lets them change values and choose
        other options but not add or remove keys or references, nor write new
        interpolations, as when handing the config to people who should tune it
        without changing its shape.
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
        directory: DirectoryFiles = DirectoryFiles(Path(config_dir))
        self._composer: ConfigComposer = ConfigComposer(directory, config_name, version_base)
        self._host: ListenHost = ListenHost(host)
        self._port: int = port
        self._allowed_origins: Sequence[Origin | re.Pattern[str] | None] = allowed_origins
        self._access_token: AccessToken = AccessToken(access_token)
        docs: MarkdownDirectory | None = None if docs_dir is None else MarkdownDirectory(Path(docs_dir))
        self._directory: DirectoryFiles = directory
        self._decoder: RequestDecoder = RequestDecoder()
        self._encoder: ResponseEncoder = ResponseEncoder()
        self._document_encoder: DocumentEncoder = DocumentEncoder()
        self._file_message_writer: FileMessageWriter = FileMessageWriter(self._encoder, edit_scope, docs)
        self._clients: ConnectedClients = ConnectedClients()
        runner: ShieldedRunner = ShieldedRunner()
        self._announcer: FileChangeAnnouncer = FileChangeAnnouncer(
            FileChangeWatcher(directory), self._clients, self._encoder, file_poll_interval, runner
        )
        self._saver: EditSaver = EditSaver(
            directory,
            FileEditor(edit_scope, self._composer),
            self._announcer,
            self._clients,
            self._encoder,
            self._file_message_writer,
            runner,
        )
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
            The URL, such as ``ws://localhost:8766/?token=...``, the token percent-encoded;
            a server listening on every interface is reached at ``localhost``.
        """
        return f"{self._base_url(server)}?{self._access_token.query()}"

    def run(self) -> None:
        """Serve until interrupted; blocks the calling thread."""
        asyncio.run(self.serve_forever())

    async def serve_forever(self) -> None:
        """
        Serve until the task is cancelled, as when sharing an event loop with other servers.

        Prints the URL pages connect to on standard error at start: with the token
        if the server generated it, since nobody else knows it, and without it if
        the application gave it, so that logs of the output do not hold its secret.
        """
        async with self.start() as server:
            url: str = (
                self.client_url(server)
                if self._access_token.is_generated
                else f"{self._base_url(server)}?{AccessToken.QUERY_PARAMETER}=<the access token the application gave>"
            )
            print(f"Config server listening; pages connect to {url}", file=sys.stderr)
            await server.serve_forever()

    def start(self) -> Server:
        """
        Create the listening server without blocking.

        Returns
        -------
        Server
            Server to enter with ``async with``; it listens until the block exits.
        """
        port: int = self._port if self._port != 0 else FreePortFinder.on(self._host.name)
        return serve(self._handle, self._host.name, port, origins=self._allowed_origins, process_request=self._admit)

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

    def _base_url(self, server: Server) -> str:
        return f"ws://{self._host.authority}:{self.port_of(server)}/"

    def _admit(self, connection: ServerConnection, request: Request) -> Response | None:
        if self._access_token.admits(request.path):
            return None
        return connection.respond(http.HTTPStatus.UNAUTHORIZED, "A valid token query parameter is required\n")

    async def _handle(self, connection: ServerConnection) -> None:
        self._clients.add(connection)
        responses: set[asyncio.Task[None]] = set()
        try:
            # Changes made while no client was connected are not announced: the greeting composes the files as they
            # now are.
            await self._announcer.start()
            await connection.send(await self._greeting())
            async for message in connection:
                response: asyncio.Task[None] = asyncio.create_task(self._respond(connection, message))
                responses.add(response)
                response.add_done_callback(responses.discard)
        except ConnectionClosed:
            return
        finally:
            self._clients.discard(connection)
            if self._clients.is_empty:
                self._announcer.stop()
            for response in responses:
                response.cancel()

    async def _greeting(self) -> str:
        # Composed for each client, since the files may have changed since the server started.
        try:
            return await asyncio.to_thread(self._greeting_message)
        except Exception:
            LOGGER.exception("Could not compose the config for a client that connected")
            return self._encoder.compose_failed("The server could not compose the config; its log tells why")

    async def _respond(self, connection: ServerConnection, message: str | bytes) -> None:
        await self._send(connection, await self._answer(connection, message))

    async def _answer(self, connection: ServerConnection, message: str | bytes) -> str:
        if isinstance(message, bytes):
            return self._encoder.failed(None, "Requests must be text messages")
        try:
            request: ComposeRequest | FileRequest | EditRequest = self._decoder.decode(message)
        except ProtocolError as error:
            return self._encoder.failed(error.request_id, str(error))
        except Exception:
            # The decoder refuses malformed messages itself; should it fail otherwise, the client still hears.
            LOGGER.exception("Could not read a request")
            return self._encoder.failed(None, "The server could not read this request; its log tells why")
        answer: Awaitable[str]
        match request:
            case FileRequest():
                answer = self._read(request)
            case EditRequest():
                answer = self._saver.save(connection, request)
            case ComposeRequest():
                answer = asyncio.to_thread(self._composed_message, request.request_id)
        return await self._answered(request.request_id, answer)

    async def _answered(self, request_id: int, answer: Awaitable[str]) -> str:
        try:
            return await answer
        except Exception:
            # Every request is answered: a failure no handler expects is logged and reported instead of leaving the
            # client waiting.
            LOGGER.exception("Could not answer request %s", request_id)
            return self._encoder.failed(request_id, "The server could not answer this request; its log tells why")

    def _greeting_message(self) -> str:
        try:
            composition: CompositionResult = self._composer.compose()
        except CompositionError as error:
            return self._encoder.compose_failed(str(error))
        return self._encoder.composed(None, self._document_encoder.encode(composition))

    def _composed_message(self, request_id: int) -> str:
        try:
            composition: CompositionResult = self._composer.compose()
        except CompositionError as error:
            return self._encoder.failed(request_id, str(error))
        return self._encoder.composed(request_id, self._document_encoder.encode(composition))

    async def _read(self, request: FileRequest) -> str:
        try:
            text: str = await asyncio.to_thread(self._directory.read, request.path)
        except (OSError, UnicodeDecodeError) as error:
            return self._encoder.failed(request.request_id, f"Could not read {request.path}: {error}")
        return await asyncio.to_thread(self._file_message_writer.read, request.request_id, request.path, text)

    @staticmethod
    async def _send(connection: ServerConnection, message: str) -> None:
        try:
            await connection.send(message)
        except ConnectionClosed:
            return
