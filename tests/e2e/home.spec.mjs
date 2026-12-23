import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the public introduction works before sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Good people\.\s*Great things\.\s*Together\./,
  );
  await page.getByRole("tab", { name: /Team up/ }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Yes to hand lettering");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("tab", { name: /Finish/ })).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("private pages ask anonymous visitors to log in", async ({ page }) => {
  await page.goto("/tasks?tab=saved");
  await expect(page).toHaveURL("/login?next=%2Ftasks%3Ftab%3Dsaved");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("pages cannot be framed by other sites", async ({ request }) => {
  const response = await request.get("/");
  expect(response.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
});
