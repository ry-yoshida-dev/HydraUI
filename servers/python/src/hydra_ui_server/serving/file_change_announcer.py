"""Polling of the config directory for files other programs change."""

from __future__ import annotations

import asyncio
import logging

from ..directory.file_change_watcher import FileChangeWatcher
from ..protocol.response_encoder import ResponseEncoder
from .connected_clients import ConnectedClients
from .shielded_runner import ShieldedRunner

LOGGER: logging.Logger = logging.getLogger(__name__)


class FileChangeAnnouncer:
    """
    Checks the config directory for changed files while clients are connected, and tells every client.

    Checks and saves of the server hold :attr:`lock`, so that a check never sees a
    file half saved and a save is never reported as a change made elsewhere.

    Parameters
    ----------
    watcher : FileChangeWatcher
        Tells which files changed.
    clients : ConnectedClients
        Clients told of changes.
    encoder : ResponseEncoder
        Writes the ``changed`` messages.
    interval : float
        Seconds between checks.
    runner : ShieldedRunner
        Runs each check to its end even when the watch stops meanwhile.
    """

    def __init__(
        self,
        watcher: FileChangeWatcher,
        clients: ConnectedClients,
        encoder: ResponseEncoder,
        interval: float,
        runner: ShieldedRunner,
    ) -> None:
        self._watcher: FileChangeWatcher = watcher
        self._clients: ConnectedClients = clients
        self._encoder: ResponseEncoder = encoder
        self._interval: float = interval
        self._runner: ShieldedRunner = runner
        self._lock: asyncio.Lock = asyncio.Lock()
        self._poll: asyncio.Task[None] | None = None
        self._is_started: asyncio.Event = asyncio.Event()

    @property
    def lock(self) -> asyncio.Lock:
        """Held while the files are checked or a file is saved."""
        return self._lock

    async def start(self) -> None:
        """
        Start watching unless already watching, and wait until the files are taken as they now are.

        Changes made while nobody watched are not reported: a client connecting
        reads the files as they now are.
        """
        if self._poll is None:
            self._is_started = asyncio.Event()
            self._poll = asyncio.create_task(self._watch(self._is_started))
        await self._is_started.wait()

    def stop(self) -> None:
        """Stop watching, as when the last client leaves; a check under way still finishes."""
        if self._poll is not None:
            self._poll.cancel()
            self._poll = None

    def note(self, path: str) -> None:
        """
        Take a file this server just wrote as it now is, so that its change is not reported.

        Parameters
        ----------
        path : str
            Path relative to the config directory.
        """
        self._watcher.note(path)

    async def announce_changes(self) -> None:
        """Tell every client of the files changed since the last check; the caller holds :attr:`lock`."""
        paths: tuple[str, ...] = await asyncio.to_thread(self._watcher.changes)
        if paths:
            self._clients.broadcast(self._encoder.changed(paths))

    async def _watch(self, is_started: asyncio.Event) -> None:
        # Stopping the watch while a check runs lets the check finish, so the watcher's state is not left half updated
        # by a thread still running.
        await self._runner.run(self._reset())
        is_started.set()
        while True:
            await asyncio.sleep(self._interval)
            await self._runner.run(self._check())

    async def _reset(self) -> None:
        async with self._lock:
            try:
                await asyncio.to_thread(self._watcher.reset)
            except Exception:
                # The checks that follow report the files as they find them; clients are not kept waiting.
                LOGGER.exception("Could not take the files of the config directory as they now are")

    async def _check(self) -> None:
        async with self._lock:
            try:
                await self.announce_changes()
            except Exception:
                # One failed check, as of a file that cannot be read, must not stop the checks that follow.
                LOGGER.exception("Could not check the config directory for changed files")
