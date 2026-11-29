import type { DependencyLink } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { dependencyRolesOf } from "./dependencyRolesOf.js";
import { linkRoleOf } from "./linkRoleOf.js";

function link(configPath: string, targetConfigPath: string): DependencyLink {
  return { configPath, targetConfigPath, dependencies: [] };
}

const SELECTED: ReadonlySet<string> = new Set(["model/vit"]);

describe("dependencyRolesOf", () => {
  it("tells the configs the chosen one reads from those reading it", () => {
    const roles = dependencyRolesOf([link("model/vit", "config"), link("trainer", "model/vit"), link("trainer", "config")], SELECTED);
    assert.deepEqual(
      [...roles],
      [
        ["config", "uses"],
        ["trainer", "usedBy"],
      ],
    );
  });

  it("counts a config read by and reading the chosen one as read by it", () => {
    const roles = dependencyRolesOf([link("trainer", "model/vit"), link("model/vit", "trainer")], SELECTED);
    assert.deepEqual([...roles], [["trainer", "uses"]]);
  });

  it("leaves out links within the chosen configs", () => {
    const roles = dependencyRolesOf([link("model/vit", "model/vit")], SELECTED);
    assert.equal(roles.size, 0);
  });
});

describe("linkRoleOf", () => {
  it("tells links from and to the chosen configs, and leaves others without a role", () => {
    assert.equal(linkRoleOf(link("model/vit", "config"), SELECTED), "uses");
    assert.equal(linkRoleOf(link("trainer", "model/vit"), SELECTED), "usedBy");
    assert.equal(linkRoleOf(link("trainer", "config"), SELECTED), undefined);
  });
});
