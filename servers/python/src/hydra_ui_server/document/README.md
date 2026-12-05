# document

## Overview

Documents sent to the browser.

## Components

| Component | Responsibility |
|-----------|----------------|
| [encoder.py](encoder.py) | `DocumentEncoder`: sections and typed fields, with interpolations, missing values and the config that wrote each; loaded configs and files |
| [node_kind.py](node_kind.py) | Whether a node is a section or a field |
| [value_type.py](value_type.py) | Kinds of field values |
