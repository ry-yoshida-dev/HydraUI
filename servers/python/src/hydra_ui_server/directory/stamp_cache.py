"""Values made from files, made again only after a file changes."""

from __future__ import annotations

import threading
from collections.abc import Callable

from .file_stamp import FileStamp
from .stamped_value import StampedValue


class StampCache[KeyT, ValueT]:
    """
    Values made from files, each kept with the stamp its file had and made again once the stamp differs.

    Thread-safe. The stamp is taken before the file is read, so a file changing in
    between is read again next time.
    """

    def __init__(self) -> None:
        self._values: dict[KeyT, StampedValue[ValueT]] = {}
        self._lock: threading.Lock = threading.Lock()

    def value(
        self,
        key: KeyT,
        stamp: FileStamp,
        make: Callable[[], ValueT],
        is_current: Callable[[ValueT], bool] = lambda _: True,
    ) -> ValueT:
        """
        Value of a file, made again if the file changed since it was last made.

        Parameters
        ----------
        key : KeyT
            The file.
        stamp : FileStamp
            Stamp the file has now, taken before ``make`` reads it.
        make : Callable[[], ValueT]
            Reads the file and makes its value.
        is_current : Callable[[ValueT], bool]
            Whether a kept value still holds, for values made from other files too.

        Returns
        -------
        ValueT
            The kept value, or the one ``make`` made.
        """
        with self._lock:
            cached: StampedValue[ValueT] | None = self._values.get(key)
        if cached is not None and cached.stamp == stamp and is_current(cached.value):
            return cached.value
        value: ValueT = make()
        with self._lock:
            self._values[key] = StampedValue(stamp=stamp, value=value)
        return value
