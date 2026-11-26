"""Serve the example config directory to HydraUI and print every config applied from the browser."""

from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from enum import Enum
from pathlib import Path

from hydra.core.config_store import ConfigStore
from omegaconf import OmegaConf

from hydra_ui_server import AppliedConfig, ConfigServer

CONFIG_DIR: Path = Path(__file__).parent / "conf"


class Device(Enum):
    """Device the analyzer runs on."""

    CPU = "cpu"
    CUDA = "cuda"
    MPS = "mps"


class Precision(Enum):
    """Floating point precision of inference."""

    FP32 = "fp32"
    FP16 = "fp16"
    BF16 = "bf16"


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


def multiply(left: float, right: float) -> float:
    """
    Product of two numbers, for the ``${mul:a,b}`` resolver.

    Parameters
    ----------
    left : float
        First factor.
    right : float
        Second factor.

    Returns
    -------
    float
        The product.
    """
    return left * right


def register_configs() -> None:
    """Register the structured runtime schema and the resolvers the example config interpolates with."""
    ConfigStore.instance().store(name="runtime_schema", node=RuntimeConfig, package="runtime")
    OmegaConf.register_new_resolver("len", len, replace=True)
    OmegaConf.register_new_resolver("mul", multiply, replace=True)


def print_applied(applied: AppliedConfig) -> None:
    """
    Print the command line and YAML of an applied config, standing in for an application reconfiguring itself.

    Parameters
    ----------
    applied : AppliedConfig
        Config applied from the browser.
    """
    print(f"python analyze.py {' '.join(applied.overrides)}")
    print(OmegaConf.to_yaml(applied.config))


def main() -> None:
    """Parse the command line and serve until interrupted."""
    parser: argparse.ArgumentParser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8766, help="port to listen on (default: 8766)")
    arguments: argparse.Namespace = parser.parse_args()
    port: int = arguments.port
    logging.basicConfig(level=logging.INFO)
    register_configs()
    ConfigServer(CONFIG_DIR, "config", on_apply=print_applied, port=port).run()


if __name__ == "__main__":
    main()
