import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Megaphone } from "lucide-react";
import {
  applyToTask,
  closeTask,
  decideApplication,
  inviteToTask,
  leaveTask,
  postComment,
  removeContributor,
  reportTask,
  respondToInvite,
  startTask,
  withdrawApplication,
} from "@/app/actions/crew";
import { Card, Empty, PageHeader, Section, Status, Tag } from "@/components/shared/bits";
import { Avatar, CrewSlots } from "@/components/shared/figure";
import { ButtonLink } from "@/components/ui/button";
import {
  ActionButton,
  ActionForm,
  LocalTime,
  SelectField,
  SubmitButton,
  TextArea,
} from "@/components/ui/form";
import { getDiscussion, getMembers, getTask, requireProfile } from "@/lib/data";
import { KINDS } from "@/lib/options";
import { isPast, relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import { id } from "@/lib/validations";
import { BackLink } from "@/components/motion/back-link";
import { Page, Row } from "@/components/motion/page";
import { RoomSign } from "@/components/motion/room";
import { SaveButton } from "@/components/tasks/save-button";

export const metadata: Metadata = { title: "Request" };

type Person = { id: string; name: string; headline: string | null } | null;

/** With `travel`, the figure walks to wherever the same person shows up next on the page. */
function PersonLine({
  person,
  fallback,
  travel = false,
}: {
  person: Person;
  fallback: string;
  travel?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ViewTransition
        name={travel ? `person-${fallback}` : undefined}
        share="person"
        default="none"
      >
        <Avatar id={person?.id ?? fallback} />
      </ViewTransition>
      <div className="min-w-0">
        {person ? (
          <Link
            href={`/profile/${person.id}`}
            className="font-semibold wrap-anywhere hover:underline"
          >
            {person.name}
          </Link>
        ) : (
          <span className="font-semibold">Former member</span>
        )}
        {person?.headline && <p className="text-sm text-muted wrap-anywhere">{person.headline}</p>}
      </div>
    </div>
  );
}

export default async function TaskPage({ params }: PageProps<"/tasks/[id]">) {
  const me = await requireProfile();
  const taskId = id.safeParse((await params).id);
  const task = taskId.success ? await getTask(taskId.data) : null;
  if (!task) notFound();

  const values = { taskId: task.id };
  const isOwner = task.owner_id === me.id;
  const live = task.status === "open" || task.status === "in_progress";
  const expired = isPast(task.deadline);
  const team = task.team.filter((row) => row.status === "active");
  const invited = task.team.filter((row) => row.status === "invited");
  const mine = task.team.find((row) => row.profile_id === me.id);
  const onTeam = isOwner || mine?.status === "active";
  const application = task.applications.find((row) => row.applicant_id === me.id);
  const pending = isOwner ? task.applications.filter((row) => row.status === "pending") : [];

  const [discussion, members] = await Promise.all([
    onTeam ? getDiscussion(task.id) : [],
    isOwner && live ? getMembers(task.community_id) : [],
  ]);
  const busy = new Set(
    [me.id, ...team, ...invited].map((row) => (typeof row === "string" ? row : row.profile_id)),
  );
  for (const row of pending) busy.add(row.applicant_id);
  const invitable = members.filter((row) => row.status === "active" && !busy.has(row.profile_id));

  return (
    <Page>
      <div className="grid gap-3">
        <BackLink />
        <RoomSign id={task.id} category={task.category}>
          <PageHeader
            title={task.title}
            action={
              isOwner && live ? (
                <ButtonLink href={`/tasks/${task.id}/edit`} variant="secondary">
                  Edit
                </ButtonLink>
              ) : !isOwner ? (
                <SaveButton id={task.id} saved={task.saved.length > 0} />
              ) : undefined
            }
          >
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Status status={task.status} />
              <span>
                {KINDS[task.kind]} in{" "}
                <Link
                  href={`/communities/${task.community.slug}`}
                  className="font-semibold text-foreground underline"
                >
                  {task.community.name}
                </Link>
              </span>
            </span>
          </PageHeader>
        </RoomSign>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_19rem] lg:grid-rows-[auto_1fr] lg:gap-y-5">
        {!isOwner && live && (
          <Card className="grid gap-4 max-lg:order-first lg:col-start-2">
            {mine?.status === "invited" ? (
              <>
                <h2 className="font-display text-xl">You&rsquo;re invited</h2>
                <p className="text-muted">Join the team to see the discussion and get started.</p>
                <ActionButton
                  action={respondToInvite}
                  values={{ ...values, accept: "true" }}
                  variant="primary"
                  party
                >
                  Join the team
                </ActionButton>
                <ActionButton action={respondToInvite} values={{ ...values, accept: "false" }}>
                  Decline
                </ActionButton>
              </>
            ) : mine?.status === "active" ? (
              <>
                <h2 className="font-display text-xl">You&rsquo;re on the team</h2>
                <ActionButton
                  action={leaveTask}
                  values={values}
                  confirm={{
                    title: "Leave this team?",
                    body: "You'll lose access to the discussion. To come back, you'd need a new invitation.",
                    action: "Leave team",
                  }}
                >
                  Leave team
                </ActionButton>
              </>
            ) : application?.status === "pending" ? (
              <>
                <h2 className="font-display text-xl">Application sent</h2>
                <p className="text-muted">
                  We&rsquo;ll let you know when there&rsquo;s a decision.
                </p>
                <ActionButton action={withdrawApplication} values={values}>
                  Withdraw
                </ActionButton>
              </>
            ) : task.status !== "open" || expired ? (
              <p className="text-muted">
                {expired && task.status === "open"
                  ? "The deadline has passed, so applications are closed."
                  : "The team is set, so applications are closed."}
              </p>
            ) : application && application.status !== "withdrawn" ? (
              <p className="text-muted">
                You weren&rsquo;t chosen this time. There&rsquo;s more to explore.
              </p>
            ) : (
              <ActionForm action={applyToTask} className="gap-4">
                <h2 className="font-display text-xl">Want to help?</h2>
                <input type="hidden" name="taskId" value={task.id} />
                <TextArea
                  name="message"
                  label="Add a note"
                  optional
                  maxLength={1000}
                  hint="Only the person who posted this will see it."
                />
                <SubmitButton>Apply to join</SubmitButton>
              </ActionForm>
            )}
          </Card>
        )}
        <div className="grid min-w-0 gap-10 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {pending.length > 0 && (
            <section id="applications" className="grid scroll-mt-20 gap-4">
              <h2 className="font-display text-xl">
                {pending.length === 1
                  ? "1 person wants to help"
                  : `${pending.length} people want to help`}
              </h2>
              <ul className="grid gap-3">
                {pending.map((row) => (
                  <Row key={row.applicant_id}>
                    <li>
                      <Card className="grid gap-4">
                        <PersonLine person={row.applicant} fallback={row.applicant_id} travel />
                        {row.message && (
                          <p className="whitespace-pre-line wrap-anywhere">{row.message}</p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <ActionButton
                            action={decideApplication}
                            values={{ ...values, applicantId: row.applicant_id, accept: "true" }}
                            variant="primary"
                            label={`Accept ${row.applicant?.name ?? "applicant"}`}
                          >
                            Accept
                          </ActionButton>
                          <ActionButton
                            action={decideApplication}
                            values={{ ...values, applicantId: row.applicant_id, accept: "false" }}
                            label={`Decline ${row.applicant?.name ?? "applicant"}`}
                          >
                            Decline
                          </ActionButton>
                        </div>
                      </Card>
                    </li>
                  </Row>
                ))}
              </ul>
            </section>
          )}

          <section className="grid gap-5">
            <h2 className="font-display text-xl">About this request</h2>
            <p className="max-w-[68ch] leading-relaxed whitespace-pre-line wrap-anywhere">
              {task.description}
            </p>
            {task.skills.length > 0 && (
              <p className="flex flex-wrap gap-2">
                {task.skills.map(({ skill }) => (
                  <Tag key={skill.id}>{skill.name}</Tag>
                ))}
              </p>
            )}
          </section>

          {onTeam && (
            <Section title="Team discussion">
              {discussion.length ? (
                <ol className="grid gap-5">
                  {discussion.map((message) => (
                    <Row key={message.id}>
                      <li
                        className={cn(
                          "flex gap-3",
                          message.kind === "update" && "rounded-card bg-tint p-4",
                        )}
                      >
                        <Avatar id={message.author?.id ?? message.id} />
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-semibold">
                              {message.author?.name ?? "Former member"}
                            </span>
                            <span className="text-sm text-muted">
                              {relativeTime(message.created_at)}
                            </span>
                            {message.kind === "update" && (
                              <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                                <Megaphone aria-hidden="true" className="size-4" /> Update
                              </span>
                            )}
                          </p>
                          <p className="mt-1 max-w-[65ch] whitespace-pre-line wrap-anywhere">
                            {message.body}
                          </p>
                        </div>
                      </li>
                    </Row>
                  ))}
                </ol>
              ) : (
                <Empty title="No messages yet">
                  {team.length
                    ? "Say hello and agree on a first step."
                    : "When someone joins, you can plan the work together here."}
                </Empty>
              )}
              {live && team.length > 0 && (
                <ActionForm action={postComment} resetOnSuccess className="gap-3">
                  <input type="hidden" name="taskId" value={task.id} />
                  <TextArea name="body" label="Message the team" rows={3} maxLength={2000} />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {isOwner ? (
                      <label className="flex min-h-11 items-center gap-2">
                        <input type="checkbox" name="update" className="size-5 accent-primary" />
                        Highlight as an update
                      </label>
                    ) : (
                      <span />
                    )}
                    <SubmitButton>Send</SubmitButton>
                  </div>
                </ActionForm>
              )}
            </Section>
          )}
        </div>

        <aside aria-label="Request details" className="grid gap-5 lg:col-start-2">
          <Card className="grid gap-5">
            <PersonLine person={task.owner} fallback={task.owner_id} />
            <dl className="grid gap-4 [&_dt]:text-sm [&_dt]:text-muted">
              <div>
                <dt>Deadline</dt>
                <dd className="font-semibold">
                  <LocalTime iso={task.deadline} />
                </dd>
              </div>
              {task.commitment && (
                <div>
                  <dt>Time needed</dt>
                  <dd className="wrap-anywhere">{task.commitment}</dd>
                </div>
              )}
              {task.reward && (
                <div>
                  <dt>Thank-you</dt>
                  <dd className="wrap-anywhere">{task.reward}</dd>
                </div>
              )}
              <div>
                <dt>Category</dt>
                <dd>{task.category}</dd>
              </div>
              {!onTeam && (
                <div>
                  <dt>People needed</dt>
                  <dd>{task.contributors_needed}</dd>
                </div>
              )}
            </dl>
          </Card>

          {onTeam && (
            <Card className="grid gap-4">
              <h2 className="font-display text-xl">Crew</h2>
              <p className="text-sm text-muted">
                <CrewSlots joined={team.length} needed={task.contributors_needed} />
              </p>
              {[...team, ...invited].length > 0 && (
                <ul className="grid gap-4">
                  {[...team, ...invited].map((row) => (
                    <Row key={row.profile_id}>
                      <li className="grid gap-1">
                        <PersonLine person={row.person} fallback={row.profile_id} travel />
                        <div className="flex items-center justify-between gap-2 pl-13 text-sm text-muted">
                          {row.status === "invited" ? "Invited" : "Joined"}
                          {isOwner && live && (
                            <ActionButton
                              action={removeContributor}
                              values={{ ...values, profileId: row.profile_id }}
                              variant="ghost"
                              label={`Remove ${row.person?.name ?? "this person"}`}
                              confirm={{
                                title: `Remove ${row.person?.name ?? "this person"}?`,
                                body: "They'll lose access to the team discussion.",
                                action: "Remove",
                              }}
                            >
                              Remove
                            </ActionButton>
                          )}
                        </div>
                      </li>
                    </Row>
                  ))}
                </ul>
              )}
              {isOwner && live && invitable.length > 0 && (
                <ActionForm action={inviteToTask} className="gap-3 border-t border-border pt-4">
                  <input type="hidden" name="taskId" value={task.id} />
                  <SelectField name="profileId" label="Invite someone" defaultValue="">
                    <option value="" disabled>
                      Choose a member
                    </option>
                    {invitable.map((row) => (
                      <option key={row.profile_id} value={row.profile_id}>
                        {row.person.name}
                      </option>
                    ))}
                  </SelectField>
                  <SubmitButton variant="secondary">Send invitation</SubmitButton>
                </ActionForm>
              )}
            </Card>
          )}

          {isOwner && live && (
            <Card className="grid gap-3">
              {task.status === "in_progress" ? (
                <ActionButton
                  action={closeTask}
                  values={{ ...values, outcome: "completed" }}
                  variant="primary"
                  party
                  confirm={{
                    title: "Mark this complete?",
                    body: "The discussion closes and the work appears on everyone's profile. You can't reopen it.",
                    action: "Mark complete",
                  }}
                >
                  Mark complete
                </ActionButton>
              ) : (
                team.length > 0 && (
                  <ActionButton
                    action={startTask}
                    values={values}
                    variant="primary"
                    confirm={{
                      title: "Start with this crew?",
                      body: "Applications close, and anyone still waiting hears they weren't chosen. You can still invite people.",
                      action: "Start work",
                    }}
                  >
                    Start with this crew
                  </ActionButton>
                )
              )}
              <ActionButton
                action={closeTask}
                values={{ ...values, outcome: "cancelled" }}
                variant="ghost"
                confirm={{
                  title: "Cancel this request?",
                  body: "The team and applicants will be told, and you can't reopen it.",
                  action: "Cancel request",
                }}
              >
                Cancel request
              </ActionButton>
            </Card>
          )}

          {!isOwner && (
            <details className="px-1 text-sm">
              <summary className="min-h-11 content-center text-muted hover:text-foreground">
                Report this request
              </summary>
              <ActionForm action={reportTask} className="mt-2 gap-3">
                <input type="hidden" name="taskId" value={task.id} />
                <TextArea
                  name="reason"
                  label="What's wrong?"
                  rows={3}
                  maxLength={1000}
                  hint="Community admins see this, without your name."
                />
                <SubmitButton variant="secondary">Send report</SubmitButton>
              </ActionForm>
            </details>
          )}
        </aside>
      </div>
    </Page>
  );
}
