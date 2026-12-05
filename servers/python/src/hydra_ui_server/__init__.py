"""WebSocket server letting HydraUI compose and edit Hydra configurations from a browser."""

from .composition import CompositionError
from .config_server import LOCAL_ORIGINS, ConfigServer
from .editing import EditScope

__all__ = ["LOCAL_ORIGINS", "CompositionError", "ConfigServer", "EditScope"]
