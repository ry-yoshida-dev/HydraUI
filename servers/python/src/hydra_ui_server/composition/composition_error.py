"""Error raised when a selection does not compose."""


class CompositionError(Exception):
    """Raised when Hydra or OmegaConf rejects a selection; the message is shown to the user."""
