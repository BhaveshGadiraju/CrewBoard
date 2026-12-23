import "server-only";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionCode, ActionResult } from "@/lib/result";

const CODES = new Set<string>([
  "INVALID",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "CONFLICT",
  "RATE_LIMITED",
]);

/** Repeated keys, and keys ending in [], become arrays. React's own fields are dropped. */
export function formValues(form: FormData) {
  const values: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    if (key.startsWith("$ACTION")) continue;
    const all = form.getAll(key).filter((value) => typeof value === "string");
    if (key.endsWith("[]")) values[key.slice(0, -2)] = all;
    else values[key] = all.length > 1 ? all : all[0];
  }
  return values;
}

export function invalid(error: z.ZodError): ActionResult<never> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
  return { ok: false, code: "INVALID", message: "Check the highlighted fields.", fields };
}

export function internal(cause: { code?: string } | unknown): ActionResult<never> {
  const id = randomUUID().slice(0, 8);
  // Log the code only. Database messages can quote what people typed.
  console.error(`[${id}]`, (cause as { code?: string } | null)?.code ?? "unexpected failure");
  return {
    ok: false,
    code: "INTERNAL",
    message: `Something went wrong on our side. Try again, or quote reference ${id}.`,
  };
}

type Client = Awaited<ReturnType<typeof createClient>>;
type DbError = { message: string; details: string | null; code: string };

/** Validates input, confirms who is calling, then runs one database function as that person. */
export async function run<S extends z.ZodType, T>(
  schema: S,
  form: FormData,
  call: (db: Client, input: z.output<S>) => PromiseLike<{ data: T; error: DbError | null }>,
): Promise<ActionResult<T>> {
  const parsed = schema.safeParse(formValues(form));
  if (!parsed.success) return invalid(parsed.error);
  try {
    const db = await createClient();
    const { data: auth } = await db.auth.getUser();
    if (!auth.user) {
      return { ok: false, code: "UNAUTHENTICATED", message: "Your session ended. Sign in again." };
    }
    const { data, error } = await call(db, parsed.data);
    if (!error) return { ok: true, data };
    if (error.code === "P0001" && CODES.has(error.message)) {
      return {
        ok: false,
        code: error.message as ActionCode,
        message: error.details ?? "That didn't work. Try again.",
      };
    }
    return internal(error);
  } catch (error) {
    return internal(error);
  }
}
