import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Go, PageHeader, Section } from "@/components/shared/bits";
import { ButtonLink } from "@/components/ui/button";
import { getCommunities, requireProfile } from "@/lib/data";
import { CommunitySign } from "@/components/motion/community-sign";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Communities" };

type Community = Awaited<ReturnType<typeof getCommunities>>[number];

function CommunityList({ items }: { items: Community[] }) {
  return (
    <ul className="stagger grid gap-4 sm:grid-cols-2">
      {items.map((community) => (
        <li key={community.id}>
          <Link
            href={`/communities/${community.slug}`}
            transitionTypes={["walk-in"]}
            className="doorstep block h-full"
          >
            <CommunitySign
              id={community.id}
              className="relative grid h-full content-start gap-2 pr-16 sm:pr-20"
            >
              <span className="font-display text-xl wrap-anywhere">{community.name}</span>
              {community.description && (
                <span className="line-clamp-2 text-muted wrap-anywhere">
                  {community.description}
                </span>
              )}
              <span className="text-sm text-muted">
                {community.member_count === 1 ? "1 member" : `${community.member_count} members`}
                {community.my_status === "pending" && ", waiting for approval"}
                {community.my_status === "active" &&
                  community.my_role === "admin" &&
                  ", you're an admin"}
              </span>
              <Go className="absolute right-5 bottom-5" />
            </CommunitySign>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function Communities() {
  await requireProfile();
  const all = await getCommunities();
  const mine = all.filter((c) => c.my_status === "active" || c.my_status === "pending");
  const others = all.filter((c) => !mine.includes(c));
  return (
    <Page>
      <PageHeader
        title="Communities"
        action={
          <ButtonLink href="/communities/new" variant="secondary">
            Create a community
          </ButtonLink>
        }
      >
        Your university, club or group. Requests stay with the people in it.
      </PageHeader>
      {mine.length > 0 && (
        <Section title="Yours">
          <CommunityList items={mine} />
        </Section>
      )}
      <Section title="Open to join requests">
        {others.length ? (
          <CommunityList items={others} />
        ) : (
          <Empty title="No other communities are listed">
            Some communities are unlisted. If someone sent you an invite link, open it to ask to
            join.
          </Empty>
        )}
      </Section>
    </Page>
  );
}
