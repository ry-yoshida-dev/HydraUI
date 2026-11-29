# runtime_schema

## Overview

Structured config `serve_example.py` registers as `runtime_schema`, typing the `runtime` node of the example config.

## Components

| Component | Responsibility |
|-----------|----------------|
| [runtime_config.py](runtime_config.py) | `RuntimeConfig`: fields of the `runtime` node and their defaults |
| [device.py](device.py) | Devices the analyzer runs on |
| [precision.py](precision.py) | Floating point precisions of inference |
