import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Empty, PageHeader, Section, Status } from "@/components/shared/bits";
import { TaskList } from "@/components/tasks/task-list";
import { ButtonLink } from "@/components/ui/button";
import {
  exploreTasks,
  getJoinQueue,
  getMyCommunities,
  getMyWork,
  requireProfile,
} from "@/lib/data";
import { explore } from "@/lib/validations";
import { Page } from "@/components/motion/page";
import { RoomLink, RoomSign } from "@/components/motion/room";

export const metadata: Metadata = { title: "Home" };

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function Dashboard() {
  const me = await requireProfile();
  const communities = await getMyCommunities();
  if (!communities.length) {
    return (
      <Page>
        <PageHeader title={`Hello, ${me.name}`} />
        <Empty
          title="Start with a community"
          action={
            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/communities">Find a community</ButtonLink>
              <ButtonLink href="/communities/new" variant="secondary">
                Create one
              </ButtonLink>
            </div>
          }
        >
          Requests live inside communities like your university or club. Join one to see what people
          are making, or start your own and invite them.
        </Empty>
      </Page>
    );
  }

  const [work, queue, matched, latest] = await Promise.all([
    getMyWork(me.id),
    getJoinQueue(),
    exploreTasks(explore.parse({ matched: "1" }), 3),
    exploreTasks(explore.parse({}), 5),
  ]);

  const todo = [
    ...work.team
      .filter(
        (row) => row.status === "invited" && ["open", "in_progress"].includes(row.task.status),
      )
      .map((row) => ({
        href: `/tasks/${row.task.id}`,
        text: "You're invited to join",
        subject: row.task.title,
      })),
    ...work.posted
      .map((task) => ({
        task,
        waiting: task.applications.filter((a) => a.status === "pending").length,
      }))
      .filter(({ waiting }) => waiting > 0)
      .map(({ task, waiting }) => ({
        href: `/tasks/${task.id}#applications`,
        text: `${count(waiting, "person wants", "people want")} to help with`,
        subject: task.title,
      })),
    ...queue.map((community) => ({
      href: `/communities/${community.slug}`,
      text: `${count(community.waiting, "person is", "people are")} waiting to join`,
      subject: community.name,
    })),
  ];
  const active = [
    ...work.posted.filter((task) => task.status === "in_progress"),
    ...work.team
      .filter((row) => row.status === "active" && row.task.status === "in_progress")
      .map((r) => r.task),
  ];
  const suggested = new Set(matched.items.map((task) => task.id));
  const rest = latest.items.filter((task) => !suggested.has(task.id));

  return (
    <Page>
      <PageHeader title={`Hello, ${me.name}`}>
        {todo.length
          ? `${count(todo.length, "thing needs", "things need")} you.`
          : "You're all caught up."}
      </PageHeader>

      {todo.length > 0 && (
        <ul className="overflow-hidden rounded-card bg-night text-cream [--ring:var(--color-sun)] dark:bg-ink">
          {todo.map((item) => (
            <li key={item.href} className="border-cream/15 not-first:border-t">
              <Link
                href={item.href}
                className="group flex items-center gap-4 p-5 -outline-offset-3 hover:bg-cream/8"
              >
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {item.text} <strong className="text-sun">{item.subject}</strong>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {active.length > 0 && (
        <Section title="In progress">
          <ul className="grid gap-3 sm:grid-cols-2">
            {active.map((task) => (
              <li key={task.id}>
                <RoomLink
                  id={task.id}
                  title={task.title}
                  category={task.category}
                  className="block h-full rounded-card motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-spring motion-safe:hover:-translate-y-1"
                >
                  <RoomSign
                    id={task.id}
                    category={task.category}
                    className="grid h-full content-start gap-2"
                  >
                    <Status status={task.status} />
                    <span className="font-display text-xl wrap-anywhere">{task.title}</span>
                    <span className="text-sm text-muted">{task.community.name}</span>
                  </RoomSign>
                </RoomLink>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {matched.items.length > 0 && (
        <Section title="For your skills and interests">
          <TaskList tasks={matched.items} />
        </Section>
      )}

      {(rest.length > 0 || !matched.items.length) && (
        <Section
          title="New in your communities"
          action={
            <Link
              href="/explore"
              className="font-semibold text-primary underline underline-offset-4"
            >
              Explore all
            </Link>
          }
        >
          {rest.length ? (
            <TaskList tasks={rest} />
          ) : (
            <Empty
              title="No open requests yet"
              action={<ButtonLink href="/tasks/new">Ask for help</ButtonLink>}
            >
              Be the first to post something you&rsquo;re working on.
            </Empty>
          )}
        </Section>
      )}
    </Page>
  );
}
