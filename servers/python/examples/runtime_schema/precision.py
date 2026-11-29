"""Floating point precision of the example analyzer."""

from enum import Enum


class Precision(Enum):
    """Floating point precision of inference."""

    FP32 = "fp32"
    FP16 = "fp16"
    BF16 = "bf16"
