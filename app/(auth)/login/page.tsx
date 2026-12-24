import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/app/actions/auth";
import { ActionForm, Notice, SubmitButton, TextField } from "@/components/ui/form";
import { getUserId } from "@/lib/data";
import { hasSupabase } from "@/lib/env/public";
import { safePath } from "@/lib/validations";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Log in" };

export default async function Login({ searchParams }: PageProps<"/login">) {
  const { next, link } = await searchParams;
  const target = safePath(next);
  if (hasSupabase() && (await getUserId())) redirect(target);
  return (
    <Page className="gap-6">
      <h1 className="font-display text-4xl">Welcome back</h1>
      {link === "expired" && (
        <Notice
          result={{
            ok: false,
            code: "INVALID",
            message: "That link has expired or was already used. Log in, or ask for a new one.",
          }}
        />
      )}
      <ActionForm action={signIn}>
        <input type="hidden" name="next" value={target} />
        <TextField name="email" label="Email" type="email" autoComplete="email" />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
        />
        <SubmitButton>Log in</SubmitButton>
      </ActionForm>
      <p className="text-muted">
        <Link
          href="/forgot-password"
          transitionTypes={["next-door"]}
          className="font-semibold text-primary underline underline-offset-4"
        >
          Forgot your password?
        </Link>
      </p>
      <p className="text-muted">
        New here?{" "}
        <Link
          href="/signup"
          transitionTypes={["next-door"]}
          className="font-semibold text-primary underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </Page>
  );
}
