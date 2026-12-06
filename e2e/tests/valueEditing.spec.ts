import type { Locator, Page } from "@playwright/test";

import { expect, readConfigFile, test } from "./support/configServer.js";

async function openRun(page: Page): Promise<Locator> {
  await page.goto("/");
  await page.getByRole("button", { name: "Open run", exact: true }).click();
  return page.getByRole("textbox", { name: "seed" });
}

test("saves an edited value to its file, keeping the rest of the file as it was", async ({ page, configDir }) => {
  const original: string = await readConfigFile(configDir, "config.yaml");
  const seed: Locator = await openRun(page);

  await seed.fill("42");
  await seed.press("Enter");

  await expect(page.getByRole("region", { name: "File contents" }).getByRole("status")).toHaveText("Saved");
  await expect.poll(() => readConfigFile(configDir, "config.yaml")).toBe(original.replace("seed: 7", "seed: 42"));
});

test("undoes and redoes an edit with the buttons and the keyboard", async ({ page, configDir }) => {
  const original: string = await readConfigFile(configDir, "config.yaml");
  const edited: string = original.replace("seed: 7", "seed: 42");
  const seed: Locator = await openRun(page);
  await seed.fill("42");
  await seed.press("Enter");
  await expect.poll(() => readConfigFile(configDir, "config.yaml")).toBe(edited);

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(seed).toHaveValue("7");
  await expect.poll(() => readConfigFile(configDir, "config.yaml")).toBe(original);

  // A field text is typed in keeps the keys for its own undo, so they are pressed outside one.
  await page.getByRole("button", { name: "Filter" }).focus();
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect(seed).toHaveValue("42");
  await expect.poll(() => readConfigFile(configDir, "config.yaml")).toBe(edited);

  await page.keyboard.press("ControlOrMeta+z");
  await expect(seed).toHaveValue("7");
  await expect.poll(() => readConfigFile(configDir, "config.yaml")).toBe(original);
});
