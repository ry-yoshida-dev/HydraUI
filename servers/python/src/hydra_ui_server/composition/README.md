# composition

## Overview

Composition of the config directory from a selection of edits.

## Components

| Component | Responsibility |
|-----------|----------------|
| [config_composer.py](config_composer.py) | `ConfigComposer`: overrides parent groups first, drops edits that no longer apply, composes with Hydra |
| [override_formatter.py](override_formatter.py) | Writing values and group choices in Hydra's override grammar |
| [config_selection.py](config_selection.py) | Group choices and values edited |
| [config_group.py](config_group.py) | Group with its options and choices |
| [composition.py](composition.py) | Composed config with its overrides, dropped edits, loaded configs and files |
| [config_source.py](config_source.py) | Config loaded, with the configs its defaults list loads |
| [composition_error.py](composition_error.py) | Error of selections Hydra rejects |
