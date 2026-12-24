import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { localSupabase } from "../../scripts/local-supabase.mjs";

const local = localSupabase();

/** A signed-in browser for a new, confirmed account with a profile. */
export async function join(browser, name) {
  const email = `${name.toLowerCase()}-${randomUUID().slice(0, 8)}@e2e.test`;
  const password = randomUUID();
  const { id, call } = await local.person(email, password, { p_name: name });
  const page = await (await browser.newContext()).newPage();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL("/dashboard");
  return { page, id, call };
}

/** Reads the newest message to an address from the local mail catcher. */
export async function emailLink(address) {
  let link;
  await expect(async () => {
    const query = encodeURIComponent(`to:"${address}"`);
    const { messages } = await (
      await fetch(`${local.mailUrl}/api/v1/search?query=${query}`)
    ).json();
    const message = await (await fetch(`${local.mailUrl}/api/v1/message/${messages[0].ID}`)).json();
    link = new URL(message.HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&"));
  }).toPass();
  return link.pathname + link.search;
}

export async function expectAccessible(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

/** Collects the name of every transition animation from now on, even on a busy computer. */
export const watch = (page) =>
  page.evaluate(() => {
    window.moves = [];
    document.documentElement.addEventListener("animationstart", (event) => {
      if (event.pseudoElement.startsWith("::view-transition"))
        window.moves.push(event.animationName);
    });
  });

export const moves = (page) => page.evaluate(() => window.moves);
export const expectMove = (page, name) =>
  expect.poll(async () => (await moves(page)).join(" ")).toContain(name);

/** Pointing at something changes its fill or outline, and its text stays readable. */
export async function expectStandsOut(page, target) {
  const look = () =>
    target.evaluate((element) => {
      const { backgroundColor, boxShadow } = getComputedStyle(element);
      return `${backgroundColor} ${boxShadow}`;
    });
  await page.mouse.move(0, 0);
  const before = await look();
  await target.hover();
  await expect.poll(look).not.toBe(before);
  await target.evaluate((element) =>
    Promise.all(element.getAnimations({ subtree: true }).map(({ finished }) => finished)),
  );
  await expectAccessible(page);
}
