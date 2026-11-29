# document

## Overview

Types of the config composed by the server, and helpers reading them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigDocument.ts](ConfigDocument.ts) | Composed config with its groups, overrides, dropped edits, loaded configs, files and dependencies |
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
| [ConfigField.ts](ConfigField.ts) | Leaf value with its type, interpolation and missing state |
| [ValueType.ts](ValueType.ts) | Kinds of field values |
| [ConfigSelection.ts](ConfigSelection.ts) | Group choices and values edited |
| [selectionEquals.ts](selectionEquals.ts) | Equality of selections |
| [countSelectionDifferences.ts](countSelectionDifferences.ts) | Number of edits two selections disagree on |
| [FlatSection.ts](FlatSection.ts) | One section with its depth, ancestors and own fields |
| [flattenSections.ts](flattenSections.ts) | Listing every section of the tree in document order |
| [indexFields.ts](indexFields.ts) | Fields of the tree by path |
| [groupPathOf.ts](groupPathOf.ts) | Group directory of a `group@package` key |
| [groupSectionPath.ts](groupSectionPath.ts) | Config path a group is merged into |
| [placeLooseGroups.ts](placeLooseGroups.ts) | Section listing each group without a section of its own |
| [DocumentChange.ts](DocumentChange.ts) | Difference at one group or field |
| [diffDocuments.ts](diffDocuments.ts) | Differences between two composed configs |
| [SectionSummary.ts](SectionSummary.ts) | Field count and `_target_` of a section |
| [DocumentIndex.ts](DocumentIndex.ts) | Lookups over one composed config |
| [indexDocument.ts](indexDocument.ts) | Building fields, sections, reverse references and group placements |
| [FilteredSection.ts](FilteredSection.ts) | Section with the fields a filter keeps |
| [filterSections.ts](filterSections.ts) | Filtering the tree, keeping the sections that hold kept fields or are kept themselves |
