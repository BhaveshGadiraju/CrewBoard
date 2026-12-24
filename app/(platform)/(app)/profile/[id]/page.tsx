import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Empty, PageHeader, Section, Tag } from "@/components/shared/bits";
import { Avatar } from "@/components/shared/figure";
import { ButtonLink } from "@/components/ui/button";
import { LocalTime } from "@/components/ui/form";
import { getHistory, getProfile, requireProfile } from "@/lib/data";
import { id } from "@/lib/validations";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ params }: PageProps<"/profile/[id]">) {
  const me = await requireProfile();
  const profileId = id.safeParse((await params).id);
  const profile = profileId.success ? await getProfile(profileId.data) : null;
  if (!profile) notFound();
  const history = await getHistory(profile.id);
  const skills = profile.skills.filter((row) => row.kind === "skill");
  const interests = profile.skills.filter((row) => row.kind === "interest");
  const communities = profile.memberships.flatMap((row) =>
    row.status === "active" && row.community ? [row.community] : [],
  );

  return (
    <Page>
      <div className="flex flex-wrap items-center gap-6">
        <Avatar id={profile.id} className="size-24 motion-safe:animate-pop" />
        <div className="min-w-0 flex-1 basis-64">
          <PageHeader
            title={profile.name}
            action={
              profile.id === me.id ? (
                <ButtonLink href="/profile" variant="secondary">
                  Edit profile
                </ButtonLink>
              ) : undefined
            }
          >
            {profile.headline}
          </PageHeader>
        </div>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_17rem]">
        <div className="grid content-start gap-10">
          {profile.bio && (
            <Section title="About">
              <p className="max-w-[65ch] whitespace-pre-line wrap-anywhere">{profile.bio}</p>
            </Section>
          )}
          <Section title="Finished together">
            {history.length ? (
              <ul className="divide-y divide-border rounded-card border border-border bg-card">
                {history.map((item) => (
                  <li key={item.id} className="p-4 sm:px-5">
                    <Link
                      transitionTypes={["walk-in"]}
                      href={`/tasks/${item.id}`}
                      className="text-lg font-semibold wrap-anywhere hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="text-sm text-muted">
                      {item.was_owner ? "Organized" : "Contributed"} in {item.community_name},{" "}
                      <LocalTime iso={item.finished_at} dateOnly />
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="Nothing finished yet">
                Completed work in your shared communities shows up here.
              </Empty>
            )}
          </Section>
        </div>
        <div className="grid content-start gap-8">
          {[["Can help with", skills] as const, ["Wants to try", interests] as const].map(
            ([title, rows]) =>
              rows.length > 0 && (
                <Section key={title} title={title}>
                  <p className="flex flex-wrap gap-2">
                    {rows.map(({ skill }) => (
                      <Tag key={skill.id}>{skill.name}</Tag>
                    ))}
                  </p>
                </Section>
              ),
          )}
          {communities.length > 0 && (
            <Section title="Communities">
              <ul className="grid gap-2">
                {communities.map((community) => (
                  <li key={community.slug}>
                    <Link
                      href={`/communities/${community.slug}`}
                      className="wrap-anywhere hover:underline"
                    >
                      {community.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {profile.links.length > 0 && (
            <Section title="Links">
              <ul className="grid gap-2">
                {profile.links.map(({ url }) => (
                  <li key={url}>
                    <a
                      href={url}
                      rel="noopener noreferrer nofollow"
                      target="_blank"
                      className="inline-flex items-start gap-2 text-primary underline underline-offset-4 wrap-anywhere"
                    >
                      {url.replace("https://", "")}
                      <ExternalLink aria-hidden="true" className="mt-1 size-4 shrink-0" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </Page>
  );
}
