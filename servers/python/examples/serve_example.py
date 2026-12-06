"""Serve the example config directory to HydraUI."""

from __future__ import annotations

import argparse
import logging
import os
from pathlib import Path

from hydra.core.config_store import ConfigStore
from omegaconf import OmegaConf
from runtime_schema import RuntimeConfig

from hydra_ui_server import ConfigServer, EditScope

CONFIG_DIR: Path = Path(__file__).parent / "conf"
DOCS_DIR: Path = Path(__file__).parent / "docs"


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


def main() -> None:
    """Parse the command line and serve until interrupted."""
    parser: argparse.ArgumentParser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--config-dir",
        type=Path,
        default=CONFIG_DIR,
        help="config directory to serve and save edits to (default: the example's conf)",
    )
    parser.add_argument("--port", type=int, default=8766, help="port to listen on (default: 8766)")
    parser.add_argument(
        "--token",
        default=os.environ.get("HYDRA_UI_TOKEN"),
        help="token pages must pass to connect (default: $HYDRA_UI_TOKEN, or a random one printed at start)",
    )
    parser.add_argument(
        "--edit-scope",
        choices=[scope.value for scope in EditScope],
        default=EditScope.FULL.value,
        help="edits pages may make: 'full', or 'values' to only set values and choose options (default: full)",
    )
    arguments: argparse.Namespace = parser.parse_args()
    config_dir: Path = arguments.config_dir
    port: int = arguments.port
    token: str | None = arguments.token
    edit_scope: EditScope = EditScope(arguments.edit_scope)
    logging.basicConfig(level=logging.INFO)
    register_configs()
    ConfigServer(config_dir, "config", port=port, access_token=token, edit_scope=edit_scope, docs_dir=DOCS_DIR).run()


if __name__ == "__main__":
    main()
