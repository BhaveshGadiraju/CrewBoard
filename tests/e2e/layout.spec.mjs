import { expect, test } from "@playwright/test";
import { expectAccessible, join } from "./support.mjs";

test("the app fits a 320px screen and its menu works by keyboard", async ({ browser }) => {
  const { page } = await join(browser, "Sam");
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of [
    "/dashboard",
    "/explore",
    "/tasks",
    "/communities",
    "/profile",
    "/notifications",
  ]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
    await expectAccessible(page);
  }
  const open = page.getByRole("button", { name: "Open menu" });
  await open.press("Enter");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  await page.getByRole("dialog").getByRole("link", { name: "Explore" }).click();
  await expect(page).toHaveURL("/explore");
  await expect(page.getByRole("dialog")).toBeHidden();
});
