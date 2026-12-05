import type { ConfigDocument } from "../../src/document/ConfigDocument.js";

/**
 * Document of a small config.
 *
 * @param learningRate - Value of its one field, `lr`.
 * @returns The document.
 */
export function documentOf(learningRate: number = 0.001): ConfigDocument {
  return {
    groups: [{ path: "model", options: ["resnet", "vit"], selected: "resnet" }],
    root: {
      kind: "section",
      key: "",
      path: "",
      children: [
        {
          kind: "field",
          key: "lr",
          path: "lr",
          writer: "config",
          type: "float",
          value: learningRate,
          choices: [],
          interpolation: undefined,
          interpolationTargets: [],
          resolutionError: undefined,
          isMissing: false,
        },
      ],
    },
    sources: { configPath: "config", file: "config.yaml", group: null, package: "", children: [] },
    files: [{ path: "config.yaml", isInUse: true }],
    dependencies: [],
  };
}
