# interpolation

## Overview

Reading OmegaConf interpolation expressions: references, relative references and resolver calls.

## Components

| Component | Responsibility |
|-----------|----------------|
| [InterpolationToken.ts](InterpolationToken.ts) | Text, reference or resolver call of an expression |
| [parseInterpolation.ts](parseInterpolation.ts) | Splitting an expression into tokens and listing the paths it refers to |
