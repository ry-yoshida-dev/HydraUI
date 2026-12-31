"""Content of a config as written, before resolution."""

from __future__ import annotations

from omegaconf import DictConfig, ListConfig, OmegaConf


class RawContentConverter:
    """Converts a loaded config into plain dicts and lists as written, before its interpolations are resolved."""

    @staticmethod
    def convert(config: DictConfig | ListConfig) -> object:
        """
        Convert a config into plain dicts and lists without resolving it.

        Parameters
        ----------
        config : DictConfig | ListConfig
            Config to convert.

        Returns
        -------
        object
            Nested dicts and lists with interpolations as their ``${...}`` text, ``???``
            for missing values and enum members kept as members.
        """
        return OmegaConf.to_container(config, resolve=False, throw_on_missing=False, enum_to_str=False)
