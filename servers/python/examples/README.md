# examples

## Overview

Example config directory and the server the web example connects to.

## Components

| Component | Responsibility |
|-----------|----------------|
| [serve_example.py](serve_example.py) | Registers a structured runtime schema and the `len` and `mul` resolvers, and serves `conf`, or the directory given with `--config-dir`, with the explanations of `docs` on port 8766 |
| [runtime_schema](runtime_schema) | Structured config typing the `runtime` node, with enums |
| [docs](docs) | Markdown explaining `detector/yolo.yaml`, with images, shown beside its keys |
| [conf](conf) | Video analytics pipeline exercising Hydra's techniques, listed below |

## Examples

`conf` composes a source, a detector, a tracker and a sink, and uses:

| Technique | Where |
|-----------|-------|
| Groups nested three levels deep | `detector/backbone/stem`, `tracker/motion`, `tracker/reid` |
| Nested groups depending on the parent option | `stem` only under `cspdarknet` and `swin`, `reid` only under `deepsort` |
| Group placed under another package | `sink@output` in `config.yaml` |
| Experiments with `@package _global_` and `override` | `experiment/night_traffic.yaml`, `experiment/fast_preview.yaml`, chosen by including an `experiment` reference in the defaults list of `config.yaml` |
| Option extending a sibling option | `detector/backbone/resnet101.yaml` |
| Absolute, relative and indexed references | `${detector.input_size}`, `${..score}`, `${.width}`, `${.sizes[0]}` |
| Built-in and custom resolvers | `oc.env`, `oc.select`, `now`, `len`, `mul` |
| Mandatory values | `???` in `source/rtsp.yaml`, `tracker/reid/osnet.yaml` |
| Structured config with enums | `runtime_schema`, registered in `serve_example.py` |
| Instantiation targets | `_target_` and `_partial_` throughout |
