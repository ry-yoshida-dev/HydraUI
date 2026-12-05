# content

## Overview

Plain content of configs, shared by the other packages: JSON values, configs as written, and the keys Hydra reserves.

## Components

| Component | Responsibility |
|-----------|----------------|
| [json_value.py](json_value.py) | JSON value type |
| [json_converter.py](json_converter.py) | `JsonConverter`: loaded config values as JSON values |
| [non_finite_floats.py](non_finite_floats.py) | `NonFiniteFloats`: NaN and the infinities as the strings the protocol sends |
| [raw_content.py](raw_content.py) | `RawContent`: content of a config as written, before resolution |
| [hydra_keys.py](hydra_keys.py) | Keys Hydra gives a meaning of its own, such as `defaults` and `hydra` |
