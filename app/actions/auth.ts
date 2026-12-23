"use server";

import { redirect } from "next/navigation";
import { formValues, internal, invalid } from "@/lib/action";
import type { ActionResult } from "@/lib/result";
import { createClient } from "@/lib/supabase/server";
import * as schema from "@/lib/validations";

const throttled: ActionResult<never> = {
  ok: false,
  code: "RATE_LIMITED",
  message: "Too many tries. Wait a minute, then try again.",
};

export async function signUp(form: FormData): Promise<ActionResult> {
  const input = schema.signUp.safeParse(formValues(form));
  if (!input.success) return invalid(input.error);
  const db = await createClient();
  const { error } = await db.auth.signUp(input.data);
  if (error?.status === 429) return throttled;
  if (error?.code === "weak_password") {
    return {
      ok: false,
      code: "INVALID",
      message: "Check the highlighted fields.",
      fields: { password: "Choose a stronger password." },
    };
  }
  // An existing address gets the same answer, so sign-up never reveals who has an account.
  if (error && error.code !== "user_already_exists") return internal(error);
  return {
    ok: true,
    data: null,
    message: `Check ${input.data.email} for a link to confirm your account.`,
  };
}

export async function signIn(form: FormData): Promise<ActionResult> {
  const input = schema.signIn.safeParse(formValues(form));
  if (!input.success) return invalid(input.error);
  const { email, password, next } = input.data;
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error?.status === 429) return throttled;
  if (error) {
    return {
      ok: false,
      code: "UNAUTHENTICATED",
      message: "That email and password don't match a confirmed account.",
    };
  }
  redirect(next);
}

export async function signOut() {
  const db = await createClient();
  await db.auth.signOut();
  redirect("/");
}

export async function forgotPassword(form: FormData): Promise<ActionResult> {
  const input = schema.forgotPassword.safeParse(formValues(form));
  if (!input.success) return invalid(input.error);
  const db = await createClient();
  const { error } = await db.auth.resetPasswordForEmail(input.data.email);
  if (error?.status === 429) return throttled;
  if (error) return internal(error);
  return {
    ok: true,
    data: null,
    message: "If that address has an account, a reset link is on its way.",
  };
}

export async function resetPassword(form: FormData): Promise<ActionResult> {
  const input = schema.resetPassword.safeParse(formValues(form));
  if (!input.success) return invalid(input.error);
  const db = await createClient();
  const { error } = await db.auth.updateUser({ password: input.data.password });
  if (error?.code === "same_password" || error?.code === "weak_password") {
    return {
      ok: false,
      code: "INVALID",
      message: "Check the highlighted fields.",
      fields: { password: "Choose a different, stronger password." },
    };
  }
  if (error) {
    return {
      ok: false,
      code: "UNAUTHENTICATED",
      message: "This link has expired. Ask for a new one.",
    };
  }
  redirect("/dashboard");
}
