import type { ConfigDocument } from "../../src/document/ConfigDocument.js";
import { EMPTY_SELECTION, type ConfigSelection } from "../../src/document/ConfigSelection.js";

/**
 * Document of a small config with the given selection.
 *
 * @param selection - Selection the document was composed from.
 * @returns The document.
 */
export function documentOf(selection: ConfigSelection = EMPTY_SELECTION): ConfigDocument {
  return {
    selection,
    groups: [{ path: "model", options: ["resnet", "vit"], selected: selection.groups["model"] ?? "resnet", defaultSelected: "resnet" }],
    root: {
      kind: "section",
      key: "",
      path: "",
      children: [
        {
          kind: "field",
          key: "lr",
          path: "lr",
          type: "float",
          value: selection.values["lr"] ?? 0.001,
          choices: [],
          interpolation: undefined,
          resolutionError: undefined,
          isMissing: false,
        },
      ],
    },
    overrides: [],
    droppedGroups: [],
    droppedValues: [],
    sources: { configPath: "config", file: "config.yaml", group: null, package: "", children: [] },
    files: [{ path: "config.yaml", isInUse: true }],
    dependencies: [],
  };
}
