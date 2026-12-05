"""Keys Hydra gives a meaning of its own in config files."""

DEFAULTS_KEY: str = "defaults"
"""Top-level key of a config's defaults list."""
SELF_REFERENCE: str = "_self_"
"""Entry of a defaults list standing for the config's own keys."""
HYDRA_NODE: str = "hydra"
"""Node of the composed config configuring Hydra itself, and the group directory of its options."""
