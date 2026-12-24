import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { expectAccessible, join } from "./support.mjs";

test("the app fits a 320px screen and its menu works by keyboard", async ({ browser }) => {
  const { page, call } = await join(browser, "Sam");
  const slug = `narrow-${randomUUID().slice(0, 8)}`;
  await call("create_community", {
    p_name: "Narrow street",
    p_slug: slug,
    p_kind: "organization",
    p_description: "",
    p_listed: false,
  });
  // Someone waiting to join puts a number on the bell, which takes room in the top bar.
  const visitor = await join(browser, "Ana");
  await visitor.call("request_join", { p_slug: slug });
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
    await expect(page.getByRole("link", { name: /1 unread/ })).toBeVisible();
    await expectAccessible(page);
    const overflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    expect(await overflow(), path).toBeLessThanOrEqual(0);
    // Letters are wider on some devices, and people can widen them too (WCAG 1.4.12).
    await page.addStyleTag({
      content: "* { letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }",
    });
    expect(await overflow(), `${path} with wider text`).toBeLessThanOrEqual(0);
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
