import { z } from "zod";
import { CATEGORIES } from "@/lib/options";

const text = (max: number, label: string) =>
  z.string().trim().min(1, `Enter ${label}.`).max(max, `Keep this under ${max} characters.`);
const optional = (max: number) =>
  z.string().trim().max(max, `Keep this under ${max} characters.`).default("");
const uuids = (max: number) =>
  z
    .array(z.uuid())
    .max(max, `Choose up to ${max}.`)
    .default([])
    .transform((ids) => [...new Set(ids)]);
const flag = z
  .enum(["true", "false", "on"])
  .default("false")
  .transform((value) => value !== "false");

export const id = z.uuid();
export const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9-]{1,62}$/, "Use 2–63 lowercase letters, numbers and hyphens.");

const email = z.email("Enter a valid email address.").trim().toLowerCase();
const newPassword = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(72, "Use 72 characters or fewer.");

/** Only same-site paths may be used as a redirect target. */
export function safePath(value: unknown, fallback = "/dashboard") {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value) || /[\\\s]/.test(value))
    return fallback;
  return value;
}

export const signUp = z.strictObject({ email, password: newPassword });
export const signIn = z.strictObject({
  email,
  password: z.string().min(1, "Enter your password."),
  next: z
    .string()
    .default("")
    .transform((value) => safePath(value)),
});
export const forgotPassword = z.strictObject({ email });
export const resetPassword = z.strictObject({ password: newPassword });

export const profile = z.strictObject({
  name: text(80, "your name"),
  headline: optional(100),
  bio: optional(500),
  skills: uuids(20),
  interests: uuids(20),
  links: z
    .string()
    .default("")
    .transform((value) => [...new Set(value.split(/\s+/).filter(Boolean))])
    .pipe(
      z
        .array(
          z
            .url({ protocol: /^https$/, error: "Use full links that start with https://." })
            .max(2048),
        )
        .max(5, "Add up to 5 links."),
    ),
});

export const community = z.strictObject({
  name: text(120, "a name"),
  slug,
  kind: z.enum(["university", "organization"]),
  description: optional(500),
  listed: flag,
});
export const join = z.strictObject({ slug });
export const membership = z.strictObject({
  communityId: id,
  profileId: id,
  decision: z.enum(["approve", "decline", "suspend", "promote", "demote"]),
});

export const taskKind = z.enum(["collaboration", "request", "volunteer", "project"]);
export const task = z.strictObject({
  taskId: id.optional(),
  communityId: z.uuid("Choose a community."),
  title: text(120, "a title"),
  description: text(5000, "a description"),
  category: z.enum(CATEGORIES, "Choose a category."),
  kind: taskKind,
  deadline: z.iso.datetime({ offset: true, error: "Choose a deadline." }),
  reward: optional(200),
  commitment: optional(60),
  needed: z.coerce.number().int().min(1, "At least 1.").max(20, "Up to 20."),
  skills: uuids(10),
});

export const taskOnly = z.strictObject({ taskId: id });
export const save = z.strictObject({ taskId: id, saved: flag });
export const application = z.strictObject({ taskId: id, message: optional(1000) });
export const decision = z.strictObject({ taskId: id, applicantId: id, accept: flag });
export const invite = z.strictObject({
  taskId: id,
  profileId: z.uuid("Choose someone to invite."),
});
export const respond = z.strictObject({ taskId: id, accept: flag });
export const comment = z.strictObject({ taskId: id, body: text(2000, "a message"), update: flag });
export const close = z.strictObject({ taskId: id, outcome: z.enum(["completed", "cancelled"]) });
export const report = z.strictObject({ taskId: id, reason: text(1000, "a reason") });
export const resolve = z.strictObject({ reportId: id, remove: flag });
export const read = z.strictObject({ notificationId: id.optional() });

const param = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined);
export const explore = z.object({
  community: param(id),
  q: param(z.string().trim().min(1).max(100)),
  category: param(z.enum(CATEGORIES)),
  skill: param(id),
  kind: param(taskKind),
  due: param(z.enum(["7", "14", "30"])),
  status: param(z.enum(["open", "in_progress", "completed"])),
  sort: param(z.enum(["newest", "deadline"])),
  matched: param(z.literal("1")),
  after: param(z.iso.datetime({ offset: true })),
  afterId: param(id),
});
export type ExploreParams = z.infer<typeof explore>;
