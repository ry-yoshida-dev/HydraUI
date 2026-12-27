"""Work that runs to its end even when the client waiting for it leaves."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Coroutine

LOGGER: logging.Logger = logging.getLogger(__name__)


class ShieldedRunner:
    """
    Runs work, such as saving a file, to its end even when the task awaiting it is cancelled.

    The work is kept until done, so that cancelling the caller neither cancels nor
    loses it. A failure reaches the caller that awaits the work; once the caller is
    gone, nobody would see it, so it is logged instead.
    """

    def __init__(self) -> None:
        self._tasks: set[asyncio.Task[object]] = set()

    async def run[ResultT](self, work: Coroutine[None, None, ResultT]) -> ResultT:
        """
        Run work to its end, whatever happens to the caller meanwhile.

        Parameters
        ----------
        work : Coroutine[None, None, ResultT]
            The work.

        Returns
        -------
        ResultT
            What the work returns.
        """
        task: asyncio.Task[ResultT] = asyncio.create_task(work)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)
        try:
            return await asyncio.shield(task)
        except asyncio.CancelledError:
            task.add_done_callback(self._log_failure)
            raise

    @staticmethod
    def _log_failure(task: asyncio.Task[object]) -> None:
        error: BaseException | None = None if task.cancelled() else task.exception()
        if error is not None:
            LOGGER.error("Work the server finished for a client that left failed", exc_info=error)
