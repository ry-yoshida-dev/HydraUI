# files

## Overview

Config files read through a session, and changes made to them by other clients or programs.

## Components

| Component | Responsibility |
|-----------|----------------|
| [useConfigFile.ts](useConfigFile.ts) | Text and keys of a config file, replaced after saving or read again on request or reconnection |
| [ConfigFileOptions.ts](ConfigFileOptions.ts) | Options of `useConfigFile` |
| [ConfigFileHandle.ts](ConfigFileHandle.ts) | Result of `useConfigFile` |
| [useConfigFileText.ts](useConfigFileText.ts) | Text of a config file, for `ConfigFileView` |
| [useOutsideChange.ts](useOutsideChange.ts) | Whether a file shown was changed by another client or program, also while disconnected |
