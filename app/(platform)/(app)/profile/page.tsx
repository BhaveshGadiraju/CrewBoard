import type { Metadata } from "next";
import { saveProfile } from "@/app/actions/crew";
import { PageHeader } from "@/components/shared/bits";
import { ProfileForm } from "@/components/shared/profile-form";
import { ButtonLink } from "@/components/ui/button";
import { getProfile, requireProfile } from "@/lib/data";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Your profile" };

export default async function OwnProfile() {
  const me = await requireProfile();
  const profile = await getProfile(me.id);
  return (
    <Page>
      <PageHeader
        title="Your profile"
        action={
          <ButtonLink href={`/profile/${me.id}`} variant="secondary">
            See what others see
          </ButtonLink>
        }
      >
        Shown to people in your communities.
      </PageHeader>
      <div className="max-w-2xl">
        <ProfileForm action={saveProfile} submit="Save profile" profile={profile ?? undefined} />
      </div>
    </Page>
  );
}
