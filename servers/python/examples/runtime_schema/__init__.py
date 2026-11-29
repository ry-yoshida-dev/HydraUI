"""Structured config the example registers as ``runtime_schema``."""

from .device import Device
from .precision import Precision
from .runtime_config import RuntimeConfig

__all__ = ["Device", "Precision", "RuntimeConfig"]
