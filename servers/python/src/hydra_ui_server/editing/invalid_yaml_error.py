"""Error of text that is not YAML."""


class InvalidYamlError(ValueError):
    """The text of a config file is not valid YAML, so its keys cannot be read or edited."""
