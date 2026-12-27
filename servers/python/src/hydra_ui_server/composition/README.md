# composition

## Overview

Composition of the config directory with Hydra, as its files are written.

## Components

| Component | Responsibility |
|-----------|----------------|
| [primary_config.py](primary_config.py) | `ConfigComposer`: composes the primary config with Hydra and lists the options of each group |
| [result.py](result.py) | `CompositionResult`: composed config with its groups, loaded configs, files, dependencies and the config that wrote each key |
| [config_group.py](config_group.py) | Group with its options and the one chosen |
| [config_source.py](config_source.py) | Config loaded, with the configs its defaults list loads |
| [dependency_finder.py](dependency_finder.py) | `DependencyFinder`: which config wrote each key, and which interpolations read keys another config wrote |
| [interpolation_target_finder.py](interpolation_target_finder.py) | `InterpolationTargetFinder`: keys an interpolation reads, relative ones included |
| [key_writers.py](key_writers.py) | Which loaded config wrote each key |
| [config_dependency.py](config_dependency.py) | Interpolation in one config reading a value another config wrote |
| [error.py](error.py) | `CompositionError`: error of configs that do not compose |
