"""Typed schema of the example's ``runtime`` node."""

from __future__ import annotations

from dataclasses import dataclass

from .device import Device
from .precision import Precision


@dataclass
class RuntimeConfig:
    """
    Typed schema of the ``runtime`` node, so values are validated and enums edited as choices.

    Attributes
    ----------
    device : Device
        Device the analyzer runs on.
    precision : Precision
        Floating point precision of inference.
    batch_size : int
        Frames inferred together.
    num_workers : int
        Decoding worker threads.
    is_pinning_memory : bool
        Whether frames are copied through pinned memory.
    """

    device: Device = Device.CUDA
    precision: Precision = Precision.FP16
    batch_size: int = 8
    num_workers: int = 4
    is_pinning_memory: bool = True
