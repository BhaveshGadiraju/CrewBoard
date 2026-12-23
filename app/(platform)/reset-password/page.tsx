import type { Metadata } from "next";
import { resetPassword } from "@/app/actions/auth";
import { ActionForm, SubmitButton, TextField } from "@/components/ui/form";
import { requireUser } from "@/lib/data";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPassword() {
  await requireUser();
  return (
    <main className="mx-auto grid min-h-svh max-w-sm content-center gap-6 px-5">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Choose a new password</h1>
      <ActionForm action={resetPassword}>
        <TextField
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 10 characters."
        />
        <SubmitButton>Save password</SubmitButton>
      </ActionForm>
    </main>
  );
}
