import type { DependencyLink } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { linkRoleOf } from "./linkRoleOf.js";

function link(configPath: string, targetConfigPath: string): DependencyLink {
  return { configPath, targetConfigPath, dependencies: [] };
}

const SELECTED: ReadonlySet<string> = new Set(["model/vit"]);

describe("linkRoleOf", () => {
  it("tells links from and to the chosen configs, and leaves others without a role", () => {
    assert.equal(linkRoleOf(link("model/vit", "config"), SELECTED), "uses");
    assert.equal(linkRoleOf(link("trainer", "model/vit"), SELECTED), "usedBy");
    assert.equal(linkRoleOf(link("trainer", "config"), SELECTED), undefined);
  });
});
