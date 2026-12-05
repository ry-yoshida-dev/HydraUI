"""Error raised when the config does not compose."""


class CompositionError(Exception):
    """Raised when Hydra, OmegaConf or the YAML parser rejects the config; the message is shown to the user."""
