import type { Locator } from "@playwright/test";

import { expect, readConfigFile, test } from "./support/configServer.js";

test("composes the config again with the option picked in the defaults list", async ({ page, configDir }) => {
  const original: string = await readConfigFile(configDir, "config.yaml");
  await page.goto("/");
  const map: Locator = page.getByRole("tree", { name: "Configs loaded" });
  await expect(map.getByRole("treeitem", { name: "detector/ yolo.yaml" })).toBeVisible();

  await page.getByRole("combobox", { name: "File detector refers to" }).selectOption("detr.yaml");

  await expect(map.getByRole("treeitem", { name: "detector/ detr.yaml" })).toBeVisible();
  await expect(map.getByRole("treeitem", { name: "backbone/ resnet.yaml" })).toBeVisible();
  await expect(map.getByRole("treeitem", { name: "detector/ yolo.yaml" })).toHaveCount(0);
  await expect.poll(() => readConfigFile(configDir, "config.yaml")).toBe(original.replace("  - detector: yolo\n", "  - detector: detr\n"));
});
