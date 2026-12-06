import { writeFile } from "node:fs/promises";
import path from "node:path";

import type { Locator } from "@playwright/test";

import { expect, readConfigFile, test } from "./support/configServer.js";

test("tells of a change made to the shown file outside the page and reloads it", async ({ page, configDir }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open run", exact: true }).click();
  const seed: Locator = page.getByRole("textbox", { name: "seed" });
  await expect(seed).toHaveValue("7");

  const original: string = await readConfigFile(configDir, "config.yaml");
  await writeFile(path.join(configDir, "config.yaml"), original.replace("seed: 7", "seed: 99"));

  const notice: Locator = page.getByRole("alert").filter({ hasText: "File changed." });
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Reload" }).click();
  await expect(seed).toHaveValue("99");
  await expect(notice).toBeHidden();
});
