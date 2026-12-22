import { expect, test } from "@playwright/test";

test("the public introduction works before sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Good people\.\s*Great things\.\s*Together\./,
  );
  await expect(page.getByText("Coming soon")).toBeVisible();
});
