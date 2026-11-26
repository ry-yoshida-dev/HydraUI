"""WebSocket server editing a Hydra config from the browser."""

from __future__ import annotations

import asyncio
import logging
import re
from collections.abc import Callable, Sequence
from pathlib import Path

from websockets.asyncio.server import Server, ServerConnection, broadcast, serve
from websockets.exceptions import ConnectionClosed
from websockets.typing import Origin

from .applied_config import AppliedConfig
from .composition.composition import Composition
from .composition.composition_error import CompositionError
from .composition.config_composer import ConfigComposer
from .composition.config_selection import ConfigSelection
from .directory.config_directory import ConfigDirectory
from .document.document_encoder import DocumentEncoder
from .editing.file_edit_error import FileEditError
from .editing.yaml_content import YamlContent
from .json_value import JsonValue
from .protocol.client_request import ClientRequest
from .protocol.edit_request import EditRequest
from .protocol.file_request import FileRequest
from .protocol.protocol_error import ProtocolError
from .protocol.request_decoder import RequestDecoder
from .protocol.request_kind import RequestKind
from .protocol.response_encoder import ResponseEncoder

LOGGER: logging.Logger = logging.getLogger(__name__)

LOCAL_ORIGINS: tuple[re.Pattern[str] | None, ...] = (
    re.compile(r"https?://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?"),
    None,
)
"""Pages served from this machine, and clients sending no ``Origin`` such as scripts."""


class ConfigServer:
    """
    Serves ``spec/config-protocol.md``: lets HydraUI compose a config directory
    with edited group choices and values, read and edit its YAML files, and
    hands applied configs to the application.

    Edits of a file are written to it at once; the application keeps the config
    it runs with until the next apply.

    The application reads :attr:`current` whenever it needs the config, or
    passes ``on_apply`` to react to each change; ``on_apply`` may raise to
    reject a config, which the browser then shows as an error.

    Parameters
    ----------
    config_dir : Path | str
        Directory holding the primary config and the group directories.
    config_name : str
        Name of the primary config, without ``.yaml``.
    on_apply : Callable[[AppliedConfig], None] | None
        Called on a worker thread with every config applied from the browser,
        before it becomes :attr:`current`.
    initial_selection : ConfigSelection
        Edits the application starts with.
    host : str
        Interface to listen on.
    port : int
        Port to listen on; 0 picks a free port.
    allowed_origins : Sequence[Origin | re.Pattern[str] | None]
        Pages allowed to connect, matched against the ``Origin`` header; ``None``
        admits clients that send none. Browsers let any page open WebSockets to
        this machine, so keep this as narrow as the pages embedding HydraUI.
    version_base : str
        Hydra version whose defaults the composition follows.

    Raises
    ------
    ValueError
        If ``port`` is out of range.
    CompositionError
        If the initial selection does not compose.
    """

    def __init__(
        self,
        config_dir: Path | str,
        config_name: str,
        on_apply: Callable[[AppliedConfig], None] | None = None,
        initial_selection: ConfigSelection | None = None,
        host: str = "localhost",
        port: int = 8766,
        allowed_origins: Sequence[Origin | re.Pattern[str] | None] = LOCAL_ORIGINS,
        version_base: str = "1.3",
    ) -> None:
        if not 0 <= port <= 65535:
            raise ValueError(f"port must be between 0 and 65535, given: {port}")
        self._composer: ConfigComposer = ConfigComposer(Path(config_dir), config_name, version_base)
        self._directory: ConfigDirectory = ConfigDirectory(Path(config_dir))
        self._on_apply: Callable[[AppliedConfig], None] | None = on_apply
        self._host: str = host
        self._port: int = port
        self._allowed_origins: Sequence[Origin | re.Pattern[str] | None] = allowed_origins
        self._decoder: RequestDecoder = RequestDecoder()
        self._encoder: ResponseEncoder = ResponseEncoder()
        self._document_encoder: DocumentEncoder = DocumentEncoder()
        self._connections: set[ServerConnection] = set()
        self._apply_lock: asyncio.Lock = asyncio.Lock()
        self._edit_lock: asyncio.Lock = asyncio.Lock()
        composition: Composition = self._composer.compose(initial_selection or ConfigSelection())
        self._current: AppliedConfig = self._applied_config(composition)
        self._current_message: str = self._encoder.applied(None, self._document_encoder.encode(composition))

    @property
    def current(self) -> AppliedConfig:
        """Config last applied, or the initial one; safe to read from any thread."""
        return self._current

    def run(self) -> None:
        """Serve until interrupted; blocks the calling thread."""
        asyncio.run(self.serve_forever())

    async def serve_forever(self) -> None:
        """Serve until the task is cancelled, as when sharing an event loop with other servers."""
        async with self.start() as server:
            LOGGER.info(
                "Config server listening on %s", ", ".join(str(socket.getsockname()) for socket in server.sockets)
            )
            await server.serve_forever()

    def start(self) -> Server:
        """
        Create the listening server without blocking.

        Returns
        -------
        Server
            Server to enter with ``async with``; it listens until the block exits.
        """
        return serve(self._handle, self._host, self._port, origins=self._allowed_origins)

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

    async def _handle(self, connection: ServerConnection) -> None:
        self._connections.add(connection)
        responses: set[asyncio.Task[None]] = set()
        try:
            await connection.send(self._current_message)
            async for message in connection:
                response: asyncio.Task[None] = asyncio.create_task(self._respond(connection, message))
                responses.add(response)
                response.add_done_callback(responses.discard)
        except ConnectionClosed:
            return
        finally:
            self._connections.discard(connection)
            for response in responses:
                response.cancel()

    async def _respond(self, connection: ServerConnection, message: str | bytes) -> None:
        if isinstance(message, bytes):
            await self._send(connection, self._encoder.failed(None, "Requests must be text messages"))
            return
        try:
            request: ClientRequest | FileRequest | EditRequest = self._decoder.decode(message)
        except ProtocolError as error:
            await self._send(connection, self._encoder.failed(None, str(error)))
            return
        if isinstance(request, FileRequest):
            await self._send(connection, await self._read(request))
            return
        if isinstance(request, EditRequest):
            await self._send(connection, await self._edit(request))
            return
        match request.kind:
            case RequestKind.COMPOSE:
                await self._send(connection, await self._compose(request))
            case RequestKind.APPLY:
                answer: str | None = await self._apply(request)
                if answer is not None:
                    await self._send(connection, answer)

    async def _compose(self, request: ClientRequest) -> str:
        try:
            composition: Composition = await asyncio.to_thread(self._composer.compose, request.selection)
        except CompositionError as error:
            return self._encoder.failed(request.request_id, str(error))
        return self._encoder.composed(request.request_id, self._document_encoder.encode(composition))

    async def _read(self, request: FileRequest) -> str:
        try:
            text: str = await asyncio.to_thread(self._directory.read, request.path)
        except (OSError, UnicodeDecodeError) as error:
            return self._encoder.failed(request.request_id, f"Could not read {request.path}: {error}")
        return self._file_message(request.request_id, request.path, text)

    async def _edit(self, request: EditRequest) -> str:
        async with self._edit_lock:
            try:
                text: str = await asyncio.to_thread(self._save, request)
            except FileEditError as error:
                return self._encoder.failed(request.request_id, f"Could not edit {request.path}: {error}")
            except (OSError, UnicodeDecodeError) as error:
                return self._encoder.failed(request.request_id, f"Could not save {request.path}: {error}")
        return self._file_message(request.request_id, request.path, text)

    def _save(self, request: EditRequest) -> str:
        text: str = self._directory.read(request.path)
        if YamlContent.revision_of(text) != request.revision:
            raise FileEditError("the file changed after it was read; open it again to see what it holds now")
        edited: str = YamlContent(text).edited(request.edits)
        self._directory.write(request.path, edited)
        return edited

    def _file_message(self, request_id: int, path: str, text: str) -> str:
        try:
            entries: list[JsonValue] | None = YamlContent(text).entries()
        except FileEditError:
            entries = None
        return self._encoder.file(request_id, path, text, YamlContent.revision_of(text), entries)

    async def _apply(self, request: ClientRequest) -> str | None:
        async with self._apply_lock:
            try:
                composition: Composition = await asyncio.to_thread(self._composer.compose, request.selection)
                applied: AppliedConfig = self._applied_config(composition)
                if self._on_apply is not None:
                    await asyncio.to_thread(self._on_apply, applied)
            except CompositionError as error:
                return self._encoder.failed(request.request_id, str(error))
            except Exception as error:
                LOGGER.exception("on_apply rejected the config")
                return self._encoder.failed(request.request_id, f"The application rejected the config: {error}")
            self._current = applied
            self._current_message = self._encoder.applied(None, self._document_encoder.encode(composition))
            broadcast(
                self._connections, self._encoder.applied(request.request_id, self._document_encoder.encode(composition))
            )
        return None

    @staticmethod
    def _applied_config(composition: Composition) -> AppliedConfig:
        return AppliedConfig(
            config=composition.config, overrides=composition.overrides, selection=composition.selection
        )

    @staticmethod
    async def _send(connection: ServerConnection, message: str) -> None:
        try:
            await connection.send(message)
        except ConnectionClosed:
            return
