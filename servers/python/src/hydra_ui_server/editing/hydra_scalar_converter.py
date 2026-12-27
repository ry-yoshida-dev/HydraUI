"""Plain YAML scalars as Hydra reads them."""

from __future__ import annotations

from collections.abc import Callable
from typing import ClassVar, cast

import yaml
from omegaconf._utils import get_yaml_loader
from ruamel.yaml.scalarstring import SingleQuotedScalarString

_STRING_TAG: str = "tag:yaml.org,2002:str"


class HydraScalarConverter:
    """
    Reads YAML text as Hydra does, and writes strings so that Hydra reads them back as written.

    Hydra loads config files with OmegaConf's YAML 1.1 loader, which reads plain
    scalars such as ``yes``, ``off`` or ``1:30`` as booleans and numbers, while
    ruamel.yaml reads and writes YAML 1.2, where they are strings. Typing values
    and writing strings by this loader keeps the editor and the composed config in
    agreement.
    """

    # OmegaConf does not export its loader; it is the one OmegaConf.load, and so Hydra, reads files with. Being private,
    # it may change or go in any release: pyproject.toml keeps OmegaConf below 2.4, and
    # test_text_is_loaded_as_omegaconf_loads_files fails if the loader no longer reads files as OmegaConf.load does.
    _LOADER_CLASS: ClassVar[type[yaml.SafeLoader]] = cast(type[yaml.SafeLoader], get_yaml_loader())

    def __init__(self) -> None:
        self._resolver: yaml.SafeLoader = self._LOADER_CLASS("")

    def load(self, text: str) -> object:
        """
        Read YAML text as Hydra reads a config file.

        Parameters
        ----------
        text : str
            The text.

        Returns
        -------
        object
            Plain dicts, lists and scalars.

        Raises
        ------
        yaml.YAMLError
            If the text is not YAML to this loader.
        """
        loaded: object = yaml.load(text, Loader=self._LOADER_CLASS)
        return loaded

    def is_read_as_string(self, text: str) -> bool:
        """
        Tell whether Hydra reads a plain, unquoted scalar as a string.

        Parameters
        ----------
        text : str
            The scalar as written.

        Returns
        -------
        bool
            ``False`` for text read as a boolean, a number or null, such as ``on`` or ``1_000``.
        """
        # The stubs leave resolve untyped, so it is read through getattr.
        resolve: Callable[[type[yaml.ScalarNode], str, tuple[bool, bool]], str] = getattr(self._resolver, "resolve")
        tag: str = resolve(yaml.ScalarNode, text, (True, False))
        return tag == _STRING_TAG

    def written(self, value: str) -> str:
        """
        Mark a string to be written so that Hydra reads it back as that string.

        Parameters
        ----------
        value : str
            The string.

        Returns
        -------
        str
            ``value`` itself, or a string ruamel.yaml writes in single quotes if
            Hydra would read it unquoted as another type.
        """
        return value if self.is_read_as_string(value) else SingleQuotedScalarString(value)
