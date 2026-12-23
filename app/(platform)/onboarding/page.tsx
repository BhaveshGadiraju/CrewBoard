import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { startProfile } from "@/app/actions/crew";
import { Logo } from "@/components/shared/figure";
import { ProfileForm } from "@/components/shared/profile-form";
import { hasProfile } from "@/lib/data";

export const metadata: Metadata = { title: "Set up your profile" };

export default async function Onboarding() {
  if (await hasProfile()) redirect("/dashboard");
  return (
    <main className="mx-auto max-w-xl px-5 py-10 sm:py-16">
      <Logo className="text-primary" />
      <h1 className="mt-10 font-display text-4xl font-semibold tracking-tight">
        Introduce yourself
      </h1>
      <p className="mt-2 mb-8 text-muted">
        People in your communities will see this. Only your name is needed, and you can change it
        all later.
      </p>
      <ProfileForm action={startProfile} submit="Continue" />
    </main>
  );
}
