import type { Metadata } from "next";
import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { ActionForm, SubmitButton, TextField } from "@/components/ui/form";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUp() {
  return (
    <Page className="gap-6">
      <div>
        <h1 className="font-display text-4xl">Find your crew</h1>
        <p className="mt-2 text-muted">We&rsquo;ll email you a link to confirm it&rsquo;s you.</p>
      </div>
      <ActionForm action={signUp}>
        <TextField name="email" label="Email" type="email" autoComplete="email" />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 10 characters."
        />
        <SubmitButton>Create account</SubmitButton>
      </ActionForm>
      <p className="text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          transitionTypes={["back-door"]}
          className="font-semibold text-primary underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </Page>
  );
}
