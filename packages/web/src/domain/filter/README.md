# filter

## Overview

Matching the filter text typed in the explorer against keys and file paths.

## Components

| Component | Responsibility |
|-----------|----------------|
| [findMatch.ts](findMatch.ts) | Where filter text appears in a text |
| [passesFilter.ts](passesFilter.ts) | Whether a text passes a filter |
| [TextMatch.ts](TextMatch.ts) | Offsets of a match |
| [findMatch.test.ts](findMatch.test.ts), [passesFilter.test.ts](passesFilter.test.ts) | Tests |
