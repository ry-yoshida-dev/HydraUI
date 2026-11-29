"""Device the example analyzer runs on."""

from enum import Enum


class Device(Enum):
    """Device the analyzer runs on."""

    CPU = "cpu"
    CUDA = "cuda"
    MPS = "mps"
