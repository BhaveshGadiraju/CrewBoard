import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { emailLink, expectAccessible, join, expectMove, watch } from "./support.mjs";

test("a new person signs up, confirms by email and sets up a profile", async ({ page }) => {
  const email = `new-${randomUUID().slice(0, 8)}@e2e.test`;
  const password = randomUUID();
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Use at least 10 characters.")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeFocused();
  await expect(page.getByLabel("Email")).toHaveValue(email);

  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toContainText("Check");
  const link = await emailLink(email);
  await page.goto(link);
  await expect(page).toHaveURL("/onboarding");
  await expectAccessible(page);
  await page.getByLabel("Name").fill("Noor");
  await page.getByText("illustration", { exact: true }).first().click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Noor" })).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/");
  await page.goto(link);
  await expect(page).toHaveURL("/login?link=expired");

  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText("on its way");
  await expect(async () => {
    await page.goto(await emailLink(email));
    await expect(page).toHaveURL("/reset-password", { timeout: 1000 });
  }).toPass();
  await page.getByLabel("New password").fill(randomUUID());
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page).toHaveURL("/dashboard");
});

test("a request goes from posted to finished, privately", async ({ browser }) => {
  // Three people in three browsers, each drawing the 3D house without a graphics chip.
  test.setTimeout(150_000);
  const slug = `club-${randomUUID().slice(0, 8)}`;
  const [maya, eli, jo] = await Promise.all(
    ["Maya", "Eli", "Jo"].map((name) => join(browser, name)),
  );

  await maya.page.goto("/communities/new");
  await maya.page.getByLabel("Name", { exact: true }).fill("Film club");
  await maya.page.getByLabel("Web address").fill(slug);
  await maya.page.getByRole("button", { name: "Create community" }).click();
  await expect(maya.page).toHaveURL(`/communities/${slug}`);

  for (const { page } of [eli, jo]) {
    await page.goto(`/communities/${slug}`);
    await page.getByRole("button", { name: "Ask to join" }).click();
    await expect(page.getByText("Your request is with the admins")).toBeVisible();
  }
  await maya.page.reload();
  for (const name of ["Eli", "Jo"]) {
    await maya.page.getByRole("button", { name: `Approve ${name}` }).click();
    await expect(maya.page.getByRole("button", { name: `Approve ${name}` })).toBeHidden();
  }
  await expectAccessible(maya.page);

  await maya.page.getByRole("link", { name: "Ask for help" }).last().click();
  await maya.page.getByLabel("What do you need?").fill("Poster for Friday");
  await maya.page.getByRole("button", { name: "Post request" }).click();
  await expect(maya.page.getByText("Enter a description.")).toBeVisible();
  await expect(maya.page.getByLabel("What do you need?")).toHaveValue("Poster for Friday");
  await maya.page.getByLabel("Details").fill("A3, two films, bold type.");
  await maya.page.getByLabel("Category").selectOption("Graphic Design");
  await maya.page.getByLabel("Deadline").fill("2099-01-01T12:00");
  await expectAccessible(maya.page);
  await maya.page.getByRole("button", { name: "Post request" }).click();
  await expect(maya.page.getByRole("heading", { name: "Poster for Friday" })).toBeVisible();
  const task = new URL(maya.page.url()).pathname;

  await eli.page.goto("/explore?q=poster");
  await eli.page.getByRole("button", { name: "Save: Poster for Friday" }).click();
  await expect(
    eli.page.getByRole("button", { name: "Remove from saved: Poster for Friday" }),
  ).toBeVisible();
  await expectAccessible(eli.page);
  for (const { page } of [eli, jo]) {
    await page.goto(task);
    await page.getByLabel("Add a note").fill("I can help");
    await page.getByRole("button", { name: "Apply to join" }).click();
    await expect(page.getByText("Application sent")).toBeVisible();
  }

  await maya.page.goto("/dashboard");
  await maya.page.getByRole("link", { name: /2 people want to help with/ }).click();
  await watch(maya.page);
  await maya.page.getByRole("button", { name: "Accept Eli" }).click();
  await expectMove(maya.page, `person-${eli.id}`);
  await expect(maya.page.getByRole("button", { name: "Mark complete" })).toBeVisible();

  await eli.page.reload();
  await eli.page.getByLabel("Message the team").fill("First draft tonight");
  await eli.page.getByRole("button", { name: "Send" }).click();
  await expect(
    eli.page.getByRole("listitem").filter({ hasText: "First draft tonight" }),
  ).toBeVisible();
  await expect(eli.page.getByLabel("Message the team")).toHaveValue("");

  await jo.page.reload();
  await expect(jo.page.getByText("applications are closed")).toBeVisible();
  await expect(jo.page.getByText("First draft tonight")).toBeHidden();
  await jo.page.goto("/notifications");
  await expect(jo.page.getByText("You weren't chosen this time for")).toBeVisible();

  await maya.page.getByRole("button", { name: "Mark complete" }).click();
  const dialog = maya.page.getByRole("dialog", { name: "Mark this complete?" });
  await expectAccessible(maya.page);
  await maya.page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await maya.page.getByRole("button", { name: "Mark complete" }).click();
  await dialog.getByRole("button", { name: "Mark complete" }).click();
  await expect(maya.page.getByText("Completed", { exact: true })).toBeVisible();

  await maya.page.goto(`/profile/${eli.id}`);
  await expect(maya.page.getByRole("link", { name: "Poster for Friday" })).toBeVisible();
  await expectAccessible(maya.page);
});

test("people outside a community cannot open its requests", async ({ browser }) => {
  const [owner, outsider] = await Promise.all(
    ["Owner", "Outsider"].map((name) => join(browser, name)),
  );
  await owner.page.goto("/communities/new");
  await owner.page.getByLabel("Name", { exact: true }).fill("Private group");
  await owner.page.getByLabel("Web address").fill(`private-${randomUUID().slice(0, 8)}`);
  await owner.page.getByRole("button", { name: "Create community" }).click();
  await owner.page.getByRole("link", { name: "Ask for help" }).last().click();
  await owner.page.getByLabel("What do you need?").fill("Secret surprise party");
  await owner.page.getByLabel("Details").fill("Shh");
  await owner.page.getByLabel("Category").selectOption("Event Support");
  await owner.page.getByLabel("Deadline").fill("2099-01-01T12:00");
  await owner.page.getByRole("button", { name: "Post request" }).click();
  await expect(owner.page.getByRole("heading", { name: "Secret surprise party" })).toBeVisible();

  await outsider.page.goto(new URL(owner.page.url()).pathname);
  await expect(outsider.page.getByText("We couldn't find that")).toBeVisible();
  await outsider.page.goto(`/profile/${owner.id}`);
  await expect(outsider.page.getByText("We couldn't find that")).toBeVisible();
  await outsider.page.goto("/explore?q=secret");
  await expect(outsider.page.getByText("Secret surprise party")).toBeHidden();
});
