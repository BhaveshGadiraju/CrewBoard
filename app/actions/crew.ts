"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { run } from "@/lib/action";
import type { ActionResult } from "@/lib/result";
import * as schema from "@/lib/validations";

/** Refreshes what the person is looking at after a change. */
function done(result: ActionResult, message?: string): ActionResult {
  if (!result.ok) return result;
  revalidatePath("/", "layout");
  return { ok: true, data: null, message };
}

// Profile and communities

export async function saveProfile(form: FormData) {
  const result = await run(schema.profile, form, (db, v) =>
    db.rpc("save_profile", {
      p_name: v.name,
      p_headline: v.headline,
      p_bio: v.bio,
      p_skills: v.skills,
      p_interests: v.interests,
      p_links: v.links,
    }),
  );
  return done(result, "Profile saved.");
}

export async function startProfile(form: FormData) {
  const result = await saveProfile(form);
  if (result.ok) redirect("/dashboard");
  return result;
}

export async function createCommunity(form: FormData) {
  const result = await run(schema.community, form, (db, v) =>
    db.rpc("create_community", {
      p_name: v.name,
      p_slug: v.slug,
      p_kind: v.kind,
      p_description: v.description,
      p_listed: v.listed,
    }),
  );
  if (!result.ok) {
    return result.code === "CONFLICT" ? { ...result, fields: { slug: result.message } } : result;
  }
  revalidatePath("/", "layout");
  redirect(`/communities/${result.data}`);
}

export async function requestJoin(form: FormData) {
  return done(await run(schema.join, form, (db, v) => db.rpc("request_join", { p_slug: v.slug })));
}

export async function decideMembership(form: FormData) {
  return done(
    await run(schema.membership, form, (db, v) =>
      db.rpc("decide_membership", {
        p_community: v.communityId,
        p_profile: v.profileId,
        p_decision: v.decision,
      }),
    ),
  );
}

export async function leaveCommunity(form: FormData) {
  const result = await run(schema.membership.pick({ communityId: true }), form, (db, v) =>
    db.rpc("leave_community", { p_community: v.communityId }),
  );
  if (!result.ok) return result;
  revalidatePath("/", "layout");
  redirect("/communities");
}

// Requests

export async function saveTask(form: FormData) {
  const result = await run(schema.task, form, (db, v) =>
    db.rpc("save_task", {
      p_community: v.communityId,
      p_title: v.title,
      p_description: v.description,
      p_category: v.category,
      p_kind: v.kind,
      p_deadline: v.deadline,
      p_reward: v.reward,
      p_commitment: v.commitment,
      p_needed: v.needed,
      p_skills: v.skills,
      p_task: v.taskId,
    }),
  );
  if (!result.ok) return result;
  revalidatePath("/", "layout");
  redirect(`/tasks/${result.data}`);
}

export async function startTask(form: FormData) {
  return done(
    await run(schema.taskOnly, form, (db, v) => db.rpc("start_task", { p_task: v.taskId })),
  );
}

export async function closeTask(form: FormData) {
  return done(
    await run(schema.close, form, (db, v) =>
      db.rpc("close_task", { p_task: v.taskId, p_outcome: v.outcome }),
    ),
  );
}

export async function setSaved(form: FormData) {
  return done(
    await run(schema.save, form, (db, v) =>
      db.rpc("set_saved", { p_task: v.taskId, p_saved: v.saved }),
    ),
  );
}

// Applications and team

export async function applyToTask(form: FormData) {
  return done(
    await run(schema.application, form, (db, v) =>
      db.rpc("apply_to_task", { p_task: v.taskId, p_message: v.message }),
    ),
  );
}

export async function withdrawApplication(form: FormData) {
  return done(
    await run(schema.taskOnly, form, (db, v) =>
      db.rpc("withdraw_application", { p_task: v.taskId }),
    ),
  );
}

export async function decideApplication(form: FormData) {
  return done(
    await run(schema.decision, form, (db, v) =>
      db.rpc("decide_application", {
        p_task: v.taskId,
        p_applicant: v.applicantId,
        p_accept: v.accept,
      }),
    ),
  );
}

export async function inviteToTask(form: FormData) {
  return done(
    await run(schema.invite, form, (db, v) =>
      db.rpc("invite_to_task", { p_task: v.taskId, p_profile: v.profileId }),
    ),
    "Invitation sent.",
  );
}

export async function respondToInvite(form: FormData) {
  return done(
    await run(schema.respond, form, (db, v) =>
      db.rpc("respond_to_invite", { p_task: v.taskId, p_accept: v.accept }),
    ),
  );
}

export async function removeContributor(form: FormData) {
  return done(
    await run(schema.invite, form, (db, v) =>
      db.rpc("remove_contributor", { p_task: v.taskId, p_profile: v.profileId }),
    ),
  );
}

export async function leaveTask(form: FormData) {
  return done(
    await run(schema.taskOnly, form, (db, v) => db.rpc("leave_task", { p_task: v.taskId })),
  );
}

export async function postComment(form: FormData) {
  return done(
    await run(schema.comment, form, (db, v) =>
      db.rpc("post_comment", { p_task: v.taskId, p_body: v.body, p_update: v.update }),
    ),
  );
}

// Inbox and moderation

export async function markRead(form: FormData) {
  return done(
    await run(schema.read, form, (db, v) =>
      db.rpc("mark_read", { p_notification: v.notificationId }),
    ),
  );
}

export async function reportTask(form: FormData) {
  return done(
    await run(schema.report, form, (db, v) =>
      db.rpc("report_task", { p_task: v.taskId, p_reason: v.reason }),
    ),
    "Thanks. Your community's admins will take a look.",
  );
}

export async function resolveReport(form: FormData) {
  return done(
    await run(schema.resolve, form, (db, v) =>
      db.rpc("resolve_report", { p_report: v.reportId, p_remove: v.remove }),
    ),
  );
}
