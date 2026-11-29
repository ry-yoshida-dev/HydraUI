# settings_schema

## Overview

Structured config the document encoder tests encode, covering every field type.

## Components

| Component | Responsibility |
|-----------|----------------|
| [settings.py](settings.py) | `Settings`: scalars, a list, interpolations, a broken interpolation, a missing value and a nested section |
| [palette.py](palette.py) | Nested section with an enum and a float |
| [color.py](color.py) | Enum of the palette |
