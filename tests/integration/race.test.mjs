import { randomUUID } from "node:crypto";
import { beforeAll, expect, it } from "vitest";
import { localSupabase } from "../../scripts/local-supabase.mjs";

const run = randomUUID().slice(0, 8);
let owner, a, b, community;

beforeAll(async () => {
  const { person } = localSupabase();
  [owner, a, b] = await Promise.all(
    ["owner", "a", "b"].map((name) => person(`${name}-${run}@race.test`, randomUUID())),
  );
  const slug = `race-${run}`;
  await owner.call("create_community", {
    p_name: "Race",
    p_slug: slug,
    p_kind: "organization",
    p_description: "",
    p_listed: false,
  });
  community = (await owner.db.from("communities").select("id").eq("slug", slug).single()).data.id;
  for (const member of [a, b]) {
    await member.call("request_join", { p_slug: slug });
    await owner.call("decide_membership", {
      p_community: community,
      p_profile: member.id,
      p_decision: "approve",
    });
  }
});

const post = () =>
  owner.call("save_task", {
    p_community: community,
    p_title: "One place",
    p_description: "Only one person can join.",
    p_category: "Other",
    p_kind: "request",
    p_deadline: new Date(Date.now() + 86_400_000).toISOString(),
    p_reward: "",
    p_commitment: "",
    p_needed: 1,
    p_skills: [],
  });

it("accepts one person when two approvals race for the last place", async () => {
  for (let round = 0; round < 5; round++) {
    const task = await post();
    await Promise.all([a, b].map((x) => x.call("apply_to_task", { p_task: task, p_message: "" })));
    const results = await Promise.all(
      [a, b].map((x) =>
        owner.db.rpc("decide_application", { p_task: task, p_applicant: x.id, p_accept: true }),
      ),
    );
    expect(results.filter((r) => !r.error)).toHaveLength(1);
    expect(results.find((r) => r.error).error.message).toBe("CONFLICT");
    const { data } = await owner.db
      .from("task_contributors")
      .select("profile_id")
      .eq("task_id", task)
      .eq("status", "active");
    expect(data).toHaveLength(1);
  }
});

it("keeps one admin when two admins step down together", async () => {
  await owner.call("decide_membership", {
    p_community: community,
    p_profile: a.id,
    p_decision: "promote",
  });
  const results = await Promise.all(
    [owner, a].map((x) =>
      x.db.rpc("decide_membership", {
        p_community: community,
        p_profile: x.id,
        p_decision: "demote",
      }),
    ),
  );
  expect(results.filter((r) => !r.error)).toHaveLength(1);
});
