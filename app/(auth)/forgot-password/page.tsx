import type { Metadata } from "next";
import Link from "next/link";
import { forgotPassword } from "@/app/actions/auth";
import { ActionForm, SubmitButton, TextField } from "@/components/ui/form";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPassword() {
  return (
    <Page className="gap-6">
      <div>
        <h1 className="font-display text-4xl">Reset your password</h1>
        <p className="mt-2 text-muted">Enter your email and we&rsquo;ll send you a link.</p>
      </div>
      <ActionForm action={forgotPassword}>
        <TextField name="email" label="Email" type="email" autoComplete="email" />
        <SubmitButton>Send reset link</SubmitButton>
      </ActionForm>
      <Link
        href="/login"
        transitionTypes={["back-door"]}
        className="font-semibold text-primary underline underline-offset-4"
      >
        Back to log in
      </Link>
    </Page>
  );
}
