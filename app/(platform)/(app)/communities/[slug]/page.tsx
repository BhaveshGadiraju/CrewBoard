import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { decideMembership, leaveCommunity, requestJoin, resolveReport } from "@/app/actions/crew";
import { Card, Empty, PageHeader, Section } from "@/components/shared/bits";
import { Avatar } from "@/components/shared/figure";
import { TaskList } from "@/components/tasks/task-list";
import { ButtonLink } from "@/components/ui/button";
import { ActionButton, CopyLink } from "@/components/ui/form";
import { exploreTasks, getCommunities, getMembers, getReports, requireProfile } from "@/lib/data";
import { explore, slug as slugSchema } from "@/lib/validations";
import { CommunitySign } from "@/components/motion/community-sign";
import { Page, Row } from "@/components/motion/page";

export const metadata: Metadata = { title: "Community" };

export default async function CommunityPage({ params }: PageProps<"/communities/[slug]">) {
  const me = await requireProfile();
  const slug = slugSchema.safeParse((await params).slug);
  const community = slug.success ? (await getCommunities(slug.data))[0] : undefined;
  if (!community) notFound();
  const size = community.member_count === 1 ? "1 member" : `${community.member_count} members`;

  if (community.my_status !== "active") {
    return (
      <Page>
        <CommunitySign id={community.id}>
          <PageHeader title={community.name}>
            {community.description && <p className="wrap-anywhere">{community.description}</p>}
            <p className="mt-1">{size}</p>
          </PageHeader>
        </CommunitySign>
        {community.my_status === "pending" ? (
          <Empty title="Your request is with the admins">
            You&rsquo;ll get a note in your inbox when they approve it.
          </Empty>
        ) : community.my_status === "suspended" ? (
          <Empty title="You can't join right now">
            An admin paused your access to this community.
          </Empty>
        ) : (
          <Card className="grid justify-items-start gap-4">
            <p>
              An admin approves each new member. They&rsquo;ll see your profile when you ask to
              join.
            </p>
            <ActionButton action={requestJoin} values={{ slug: community.slug }} variant="primary">
              Ask to join
            </ActionButton>
          </Card>
        )}
      </Page>
    );
  }

  const isAdmin = community.my_role === "admin";
  const [members, reports, { items }] = await Promise.all([
    getMembers(community.id),
    isAdmin ? getReports(community.id) : [],
    exploreTasks(explore.parse({ community: community.id }), 5),
  ]);
  const active = members.filter((row) => row.status === "active");
  const waiting = members.filter((row) => row.status === "pending");
  const suspended = members.filter((row) => row.status === "suspended");
  const decide = (profileId: string, decision: string) => ({
    communityId: community.id,
    profileId,
    decision,
  });

  return (
    <Page>
      <CommunitySign id={community.id}>
        {" "}
        <PageHeader
          title={community.name}
          action={
            <div className="flex flex-wrap gap-2">
              <CopyLink path={`/communities/${community.slug}`} />
              <ButtonLink href={`/tasks/new?community=${community.id}`}>Ask for help</ButtonLink>
            </div>
          }
        >
          {community.description && <p className="wrap-anywhere">{community.description}</p>}
          <p className="mt-1">{size}</p>
        </PageHeader>
      </CommunitySign>

      {isAdmin && waiting.length > 0 && (
        <Section title="Waiting to join">
          <ul className="grid gap-3">
            {waiting.map((row) => (
              <Row key={row.profile_id} name={`member-${row.profile_id}`}>
                <li>
                  <Card className="flex flex-wrap items-center gap-4">
                    <Avatar id={row.profile_id} />
                    <div className="min-w-0 flex-1 basis-48">
                      <Link
                        href={`/profile/${row.profile_id}`}
                        className="font-semibold wrap-anywhere hover:underline"
                      >
                        {row.person.name}
                      </Link>
                      {row.person.headline && (
                        <p className="text-sm text-muted">{row.person.headline}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <ActionButton
                        action={decideMembership}
                        values={decide(row.profile_id, "approve")}
                        variant="primary"
                        label={`Approve ${row.person.name}`}
                      >
                        Approve
                      </ActionButton>
                      <ActionButton
                        action={decideMembership}
                        values={decide(row.profile_id, "decline")}
                        label={`Decline ${row.person.name}`}
                      >
                        Decline
                      </ActionButton>
                    </div>
                  </Card>
                </li>
              </Row>
            ))}
          </ul>
        </Section>
      )}

      {isAdmin && reports.length > 0 && (
        <Section title="Reports to review">
          <ul className="grid gap-3">
            {reports.map((report) => (
              <li key={report.id}>
                <Card className="grid gap-3">
                  <Link
                    href={`/tasks/${report.task.id}`}
                    className="text-lg font-semibold underline wrap-anywhere"
                  >
                    {report.task.title}
                  </Link>
                  <p className="whitespace-pre-line wrap-anywhere">{report.reason}</p>
                  <div className="flex flex-wrap gap-2">
                    <ActionButton
                      action={resolveReport}
                      values={{ reportId: report.id, remove: "false" }}
                    >
                      Keep request
                    </ActionButton>
                    <ActionButton
                      action={resolveReport}
                      values={{ reportId: report.id, remove: "true" }}
                      variant="destructive"
                      confirm={{
                        title: "Cancel this request?",
                        body: "It closes for good, and the person who posted it and their team are told.",
                        action: "Cancel request",
                      }}
                    >
                      Cancel request
                    </ActionButton>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section
        title="Open requests"
        action={
          items.length ? (
            <Link
              href={`/explore?community=${community.id}`}
              className="font-semibold text-primary underline underline-offset-4"
            >
              Explore all
            </Link>
          ) : undefined
        }
      >
        {items.length ? (
          <TaskList tasks={items} />
        ) : (
          <Empty title="No open requests">
            Post something you&rsquo;re working on and get it started.
          </Empty>
        )}
      </Section>

      <Section title="Members">
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
          {active.map((row) => (
            <Row key={row.profile_id} name={`member-${row.profile_id}`}>
              <li className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <Avatar id={row.profile_id} />
                <div className="min-w-0 flex-1 basis-48">
                  <Link
                    href={`/profile/${row.profile_id}`}
                    className="font-semibold wrap-anywhere hover:underline"
                  >
                    {row.person.name}
                  </Link>
                  <p className="text-sm text-muted wrap-anywhere">
                    {[row.role === "admin" && "Admin", row.person.headline]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
                {isAdmin && row.profile_id !== me.id && (
                  <div className="flex flex-wrap gap-1">
                    <ActionButton
                      action={decideMembership}
                      values={decide(row.profile_id, row.role === "admin" ? "demote" : "promote")}
                      variant="ghost"
                      label={`${row.role === "admin" ? "Remove admin role from" : "Make admin:"} ${row.person.name}`}
                      confirm={
                        row.role === "admin"
                          ? undefined
                          : {
                              title: `Make ${row.person.name} an admin?`,
                              body: "They'll be able to approve and suspend members, including you.",
                              action: "Make admin",
                            }
                      }
                    >
                      {row.role === "admin" ? "Remove admin role" : "Make admin"}
                    </ActionButton>
                    <ActionButton
                      action={decideMembership}
                      values={decide(row.profile_id, "suspend")}
                      variant="ghost"
                      label={`Suspend ${row.person.name}`}
                      confirm={{
                        title: `Suspend ${row.person.name}?`,
                        body: "They'll lose access straight away and leave any teams they're on here.",
                        action: "Suspend",
                      }}
                    >
                      Suspend
                    </ActionButton>
                  </div>
                )}
              </li>
            </Row>
          ))}
        </ul>
        {isAdmin && suspended.length > 0 && (
          <details>
            <summary className="min-h-11 content-center font-semibold">
              Suspended ({suspended.length})
            </summary>
            <ul className="grid gap-2">
              {suspended.map((row) => (
                <li key={row.profile_id} className="flex flex-wrap items-center gap-4">
                  <Avatar id={row.profile_id} />
                  <span className="flex-1 wrap-anywhere">{row.person.name}</span>
                  <ActionButton
                    action={decideMembership}
                    values={decide(row.profile_id, "approve")}
                    label={`Restore ${row.person.name}`}
                  >
                    Restore
                  </ActionButton>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Section>

      <div className="grid justify-items-start gap-2 border-t border-border pt-6">
        <ActionButton
          action={leaveCommunity}
          values={{ communityId: community.id }}
          variant="ghost"
          confirm={{
            title: `Leave ${community.name}?`,
            body: "You'll leave your teams here and lose access. To come back, an admin has to approve you again.",
            action: "Leave community",
          }}
        >
          Leave community
        </ActionButton>
      </div>
    </Page>
  );
}
