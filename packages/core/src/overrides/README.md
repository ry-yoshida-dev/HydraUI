# overrides

## Overview

Command line overrides in Hydra's grammar, as the server writes them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [CommandLineOverride.ts](CommandLineOverride.ts) | Operation, key and value of one override |
| [parseOverride.ts](parseOverride.ts) | Reading an override and telling group overrides from value overrides |
