# composition

## Overview

Composition of the config directory from a selection of edits.

## Components

| Component | Responsibility |
|-----------|----------------|
| [config_composer.py](config_composer.py) | `ConfigComposer`: overrides parent groups first, drops edits that no longer apply, composes with Hydra |
| [value_override_builder.py](value_override_builder.py) | `ValueOverrideBuilder`: overrides of edited values, dropping keys the config lacks and values it already holds |
| [edit_overrides.py](edit_overrides.py) | Overrides of a selection's edits, with the edits that took effect and the ones dropped |
| [override_formatter.py](override_formatter.py) | Writing values and group choices in Hydra's override grammar |
| [config_selection.py](config_selection.py) | Group choices and values edited |
| [config_group.py](config_group.py) | Group with its options and choices |
| [composition.py](composition.py) | Composed config with its overrides, dropped edits, loaded configs, files and dependencies |
| [config_source.py](config_source.py) | Config loaded, with the configs its defaults list loads |
| [dependency_finder.py](dependency_finder.py) | `DependencyFinder`: which config wrote each key, and which interpolations read keys another config wrote |
| [key_writers.py](key_writers.py) | Which loaded config wrote each key |
| [config_dependency.py](config_dependency.py) | Interpolation in one config reading a value another config wrote |
| [composition_error.py](composition_error.py) | Error of selections Hydra rejects |
