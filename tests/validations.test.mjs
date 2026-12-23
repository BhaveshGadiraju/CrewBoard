import { expect, it } from "vitest";
import { relativeTime } from "../lib/time.ts";
import * as schema from "../lib/validations/index.ts";

const id = "3f2b8c1e-5d4a-4f6b-9c7d-1a2b3c4d5e6f";
const task = {
  communityId: id,
  title: "Poster",
  description: "For Friday",
  category: "Graphic Design",
  kind: "request",
  deadline: "2030-01-01T12:00:00Z",
  needed: "2",
};

it("only redirects within the site", () => {
  expect(schema.safePath("/tasks/1?tab=a")).toBe("/tasks/1?tab=a");
  for (const bad of [
    "//evil.test",
    "/\\evil.test",
    "https://evil.test",
    "/a\\b",
    "/\t/evil.test",
    undefined,
  ]) {
    expect(schema.safePath(bad)).toBe("/dashboard");
  }
});

it("refuses fields the form does not own", () => {
  expect(schema.task.safeParse(task).success).toBe(true);
  expect(schema.task.safeParse({ ...task, owner_id: id }).success).toBe(false);
});

it("accepts only https profile links", () => {
  const links = (value) => schema.profile.safeParse({ name: "Eli", links: value });
  expect(links("https://a.test\nhttps://a.test").data.links).toEqual(["https://a.test"]);
  expect(links("javascript:alert(1)").success).toBe(false);
  expect(links("http://a.test").success).toBe(false);
});

it("ignores broken Explore filters instead of failing", () => {
  expect(schema.explore.parse({ kind: "nope", q: "film", due: "9" })).toMatchObject({ q: "film" });
});

it("describes time in plain words", () => {
  const now = Date.parse("2030-01-01T00:00:00Z");
  expect(relativeTime("2030-01-04T00:00:00Z", now)).toBe("in 3 days");
  expect(relativeTime("2029-12-31T22:00:00Z", now)).toBe("2 hours ago");
  expect(relativeTime("2030-01-01T00:00:00Z", now)).toBe("just now");
});
