# document

## Overview

Types of the config composed by the server, and helpers reading them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigDocument.ts](ConfigDocument.ts) | Composed config with its groups, loaded configs, files and dependencies |
| [ConfigSource.ts](ConfigSource.ts) | Config loaded, with the configs its defaults list loads |
| [SourceLabel.ts](SourceLabel.ts) | File name, directory and placement of a loaded config |
| [labelSource.ts](labelSource.ts) | Naming a loaded config for display |
| [ConfigDependency.ts](ConfigDependency.ts) | Interpolation in one loaded config reading a value another wrote |
| [DependencyLink.ts](DependencyLink.ts) | Every dependency of one loaded config on another |
| [linkDependencies.ts](linkDependencies.ts) | Grouping dependencies by the pair of configs they join |
| [ConfigFile.ts](ConfigFile.ts) | YAML file and whether the composition loads it |
| [ConfigGroup.ts](ConfigGroup.ts) | Config group and its options |
| [ConfigNode.ts](ConfigNode.ts) | Section or field |
| [ConfigSection.ts](ConfigSection.ts) | Mapping of the config |
| [ConfigField.ts](ConfigField.ts) | Leaf value with its type, interpolation, missing state and the config that wrote it |
| [finalValuesOf.ts](finalValuesOf.ts) | What became of each value a file writes once the config is composed |
| [FinalValues.ts](FinalValues.ts) | Final values of the keys of one file |
| [FinalValue.ts](FinalValue.ts) | In effect, overridden, resolved, unresolved or missing |
| [FinalPlacement.ts](FinalPlacement.ts) | Field where the config as composed holds a key of a file |
| [FinalOverride.ts](FinalOverride.ts) | Place where a later config overrode a key of a file, and that config |
| [interpolationTargetsOf.ts](interpolationTargetsOf.ts) | Keys an interpolation reads |
| [ValueType.ts](ValueType.ts) | Kinds of field values |
| [GroupKey.ts](GroupKey.ts) | Group and package of a `group@package` key |
| [parseGroupKey.ts](parseGroupKey.ts) | Splitting a `group@package` key |
