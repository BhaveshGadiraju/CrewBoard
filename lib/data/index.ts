import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ExploreParams } from "@/lib/validations";

// Reads for Server Components. RLS decides what each query returns, and cache()
// only shares results within a single request.

function unwrap<T>({ data, error }: { data: T; error: { code: string } | null }): NonNullable<T> {
  if (error) throw new Error(`Query failed (${error.code})`);
  return data as NonNullable<T>;
}

export const getUserId = cache(async () => {
  const db = await createClient();
  const { data } = await db.auth.getUser();
  return data.user?.id ?? null;
});

export async function requireUser() {
  const id = await getUserId();
  if (!id) redirect("/login");
  return id;
}

const getOwnProfile = cache(async (id: string) => {
  const db = await createClient();
  const { data, error } = await db
    .from("profiles")
    .select("id, name, headline")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Query failed (${error.code})`);
  return data;
});

/** The signed-in person. Anyone without a profile finishes onboarding first. */
export async function requireProfile() {
  const profile = await getOwnProfile(await requireUser());
  if (!profile) redirect("/onboarding");
  return profile;
}

export async function hasProfile() {
  return Boolean(await getOwnProfile(await requireUser()));
}

export const getSkills = cache(async () => {
  const db = await createClient();
  return unwrap(await db.from("skills").select("id, name").order("name"));
});

export const getCommunities = cache(async (slug?: string) => {
  const db = await createClient();
  return unwrap(await db.rpc("find_communities", { p_slug: slug }));
});

export async function getMyCommunities() {
  return (await getCommunities()).filter((community) => community.my_status === "active");
}

export const getUnreadCount = cache(async () => {
  const db = await createClient();
  const { count } = await db
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);
  return count ?? 0;
});

const PAGE = 20;

export async function exploreTasks(filters: ExploreParams, limit = PAGE) {
  const db = await createClient();
  const due = filters.due
    ? new Date(Date.now() + Number(filters.due) * 86_400_000).toISOString()
    : undefined;
  const rows = unwrap(
    await db.rpc("explore_tasks", {
      p_community: filters.community,
      p_q: filters.q,
      p_category: filters.category,
      p_skill: filters.skill,
      p_kind: filters.kind,
      p_due_before: due,
      p_status: filters.status,
      p_sort: filters.sort,
      p_after: filters.after,
      p_after_id: filters.afterId,
      p_matched: filters.matched === "1",
      p_limit: limit + 1,
    }),
  );
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  const next =
    rows.length > limit && last
      ? { after: filters.sort === "deadline" ? last.deadline : last.created_at, afterId: last.id }
      : null;
  return { items, next };
}
export type TaskSummary = Awaited<ReturnType<typeof exploreTasks>>["items"][number];

export async function getTask(id: string) {
  const db = await createClient();
  const { data, error } = await db
    .from("tasks")
    .select(
      "*, community:communities!tasks_community_id_fkey(id, name, slug), skills:task_skills(skill:skills(id, name)), saved:task_interests(task_id), applications:task_applications(applicant_id, message, status, created_at, applicant:profiles(id, name, headline)), team:task_contributors(profile_id, status, person:profiles(id, name, headline))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Query failed (${error.code})`);
  if (!data) return null;
  // The owner may have left the community, so their profile is looked up separately.
  const { data: owner } = await db
    .from("profiles")
    .select("id, name, headline")
    .eq("id", data.owner_id)
    .maybeSingle();
  return { ...data, owner };
}

export async function getDiscussion(taskId: string) {
  const db = await createClient();
  const rows = unwrap(
    await db
      .from("task_comments")
      .select("id, body, kind, created_at, author:profiles(id, name)")
      .eq("task_id", taskId)
      .order("created_at", { ascending: false })
      .limit(200),
  );
  return rows.reverse();
}

export async function getMembers(communityId: string) {
  const db = await createClient();
  return unwrap(
    await db
      .from("community_members")
      .select("profile_id, role, status, created_at, person:profiles(id, name, headline)")
      .eq("community_id", communityId)
      .neq("status", "left")
      .order("created_at")
      .limit(500),
  );
}

export async function getReports(communityId: string) {
  const db = await createClient();
  return unwrap(
    await db
      .from("reports")
      .select("id, reason, created_at, task:tasks!inner(id, title, community_id)")
      .eq("status", "open")
      .eq("task.community_id", communityId)
      .order("created_at")
      .limit(50),
  );
}

export async function getProfile(id: string) {
  const db = await createClient();
  const { data, error } = await db
    .from("profiles")
    .select(
      "id, name, headline, bio, links:profile_links(url), skills:profile_skills(kind, skill:skills(id, name)), memberships:community_members(status, community:communities(name, slug))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Query failed (${error.code})`);
  return data;
}

export async function getHistory(profileId: string) {
  const db = await createClient();
  return unwrap(await db.rpc("profile_history", { p_profile: profileId }));
}

export async function getMyWork(me: string) {
  const db = await createClient();
  const task =
    "id, title, category, status, deadline, community:communities!tasks_community_id_fkey(name)";
  const [posted, team, applied, saved] = await Promise.all([
    db
      .from("tasks")
      .select(`${task}, applications:task_applications(status)`)
      .eq("owner_id", me)
      .order("created_at", { ascending: false })
      .limit(100),
    db
      .from("task_contributors")
      .select(`status, updated_at, task:tasks(${task})`)
      .eq("profile_id", me)
      .in("status", ["active", "invited"])
      .order("updated_at", { ascending: false })
      .limit(100),
    db
      .from("task_applications")
      .select(`status, updated_at, task:tasks(${task})`)
      .eq("applicant_id", me)
      .order("updated_at", { ascending: false })
      .limit(100),
    db
      .from("task_interests")
      .select(`created_at, task:tasks(${task})`)
      .eq("profile_id", me)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);
  return {
    posted: unwrap(posted),
    team: unwrap(team),
    applied: unwrap(applied),
    saved: unwrap(saved),
  };
}

/** People waiting for an admin decision, across every community the person runs. */
export async function getJoinQueue() {
  const admin = (await getMyCommunities()).filter((community) => community.my_role === "admin");
  if (!admin.length) return [];
  const db = await createClient();
  const rows = unwrap(
    await db
      .from("community_members")
      .select("community_id")
      .eq("status", "pending")
      .in(
        "community_id",
        admin.map((community) => community.id),
      ),
  );
  return admin
    .map((community) => ({
      ...community,
      waiting: rows.filter((row) => row.community_id === community.id).length,
    }))
    .filter((community) => community.waiting > 0);
}

export async function getInbox() {
  const db = await createClient();
  return unwrap(
    await db
      .from("notifications")
      .select(
        "id, kind, read_at, created_at, task:tasks(id, title), community:communities(name, slug), actor:profiles!notifications_actor_id_fkey(name)",
      )
      .order("created_at", { ascending: false })
      .limit(100),
  );
}
