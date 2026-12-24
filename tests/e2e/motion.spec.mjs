import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { expectAccessible, expectMove, join, moves, watch } from "./support.mjs";

async function community(page) {
  await page.goto("/communities/new");
  await page.getByLabel("Name", { exact: true }).fill("Print club");
  await page.getByLabel("Web address").fill(`print-${randomUUID().slice(0, 8)}`);
  await page.getByRole("button", { name: "Create community" }).click();
  await page.getByRole("link", { name: "Ask for help" }).last().click();
  await page.getByLabel("What do you need?").fill("Fold two hundred zines");
  await page.getByLabel("Details").fill("An evening with music and snacks.");
  await page.getByLabel("Category").selectOption("Writing and Content");
  await page.getByLabel("Deadline").fill("2099-01-01T12:00");
  await page.getByRole("button", { name: "Post request" }).click();
  await expect(page.getByRole("heading", { name: "Fold two hundred zines" })).toBeVisible();
}

test("moving around feels like moving through a house", async ({ browser }) => {
  const { page } = await join(browser, "Ida");
  await community(page);
  const menu = page.getByRole("navigation", { name: "Main" });

  await page.goto("/dashboard");
  await watch(page);
  await menu.getByRole("link", { name: "Communities" }).click();
  await expectMove(page, "lift-in-up");
  await expect(page).toHaveURL("/communities");
  await menu.getByRole("link", { name: "Explore" }).click();
  await expectMove(page, "lift-in-down");

  await page.getByRole("link", { name: "Fold two hundred zines" }).click();
  await expectMove(page, "step-closer");
  await expect(page.getByRole("heading", { name: "Fold two hundred zines" })).toBeVisible();
  await page.evaluate(() => (window.moves = []));
  await page.getByRole("link", { name: "Back to Explore" }).click();
  await expectMove(page, "step-past");
  await expect(page).toHaveURL("/explore");
});

test("the light switch works and is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "light");
  const lights = page.getByRole("button", { name: "Switch the lights" });
  await watch(page);
  await lights.click();
  await expectMove(page, "light-circle");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expectAccessible(page);
});

test("nothing moves for people who prefer less motion", async ({ browser }) => {
  const { page } = await join(browser, "Odd");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await community(page);
  const menu = page.getByRole("navigation", { name: "Main" });
  await watch(page);
  await menu.getByRole("link", { name: "Explore" }).click();
  await expect(page).toHaveURL("/explore");
  await expect(page.getByRole("link", { name: "Fold two hundred zines" })).toBeVisible();
  await page.getByRole("button", { name: "Switch the lights" }).click();
  await expectAccessible(page);
  expect((await moves(page)).filter((name) => !name.startsWith("-ua-"))).toEqual([]);
});
