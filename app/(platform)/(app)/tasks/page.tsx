import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { Empty, Go, PageHeader, Status } from "@/components/shared/bits";
import { ButtonLink } from "@/components/ui/button";
import { getMyWork, requireProfile } from "@/lib/data";
import type { TASK_STATUS } from "@/lib/options";
import { relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import { Page, Row } from "@/components/motion/page";
import { RoomLink, RoomSign } from "@/components/motion/room";

export const metadata: Metadata = { title: "My tasks" };

const TABS = {
  posted: "Posted",
  joined: "Joined",
  applications: "Applications",
  saved: "Saved",
} as const;
type Tab = keyof typeof TABS;

const EMPTY: Record<Tab, [string, string]> = {
  posted: ["You haven't posted anything yet", "Say what you're making and who could help."],
  joined: ["You're not on a team yet", "Once someone accepts you, the work shows up here."],
  applications: ["No applications yet", "Find a request you like and offer to help."],
  saved: ["Nothing saved", "Bookmark a request to come back to it. Only you can see your list."],
};

const APPLICATION = {
  pending: "Waiting",
  accepted: "Accepted",
  rejected: "Not chosen",
  withdrawn: "Withdrawn",
};

type Row = {
  id: string;
  title: string;
  category: string;
  status: keyof typeof TASK_STATUS;
  deadline: string;
  community: { name: string };
};

export default async function MyTasks({ searchParams }: PageProps<"/tasks">) {
  const me = await requireProfile();
  const { tab: raw } = await searchParams;
  const tab: Tab = typeof raw === "string" && Object.hasOwn(TABS, raw) ? (raw as Tab) : "posted";
  const work = await getMyWork(me.id);

  const rows: { task: Row; note?: string }[] = {
    posted: () =>
      work.posted.map((task) => {
        const waiting = task.applications.filter((a) => a.status === "pending").length;
        return { task, note: waiting ? `${waiting} to review` : undefined };
      }),
    joined: () =>
      work.team.map((row) => ({
        task: row.task,
        note: row.status === "invited" ? "Invited" : undefined,
      })),
    applications: () =>
      work.applied.map((row) => ({ task: row.task, note: APPLICATION[row.status] })),
    saved: () => work.saved.map((row) => ({ task: row.task })),
  }[tab]();

  return (
    <Page>
      <PageHeader title="My tasks" />
      <div className="grid gap-5">
        <nav aria-label="My tasks" className="-mx-1 flex gap-2 overflow-x-auto p-1">
          {Object.entries(TABS).map(([key, label], i, all) => (
            <Link
              key={key}
              href={`/tasks?tab=${key}`}
              transitionTypes={[
                i > all.findIndex(([name]) => name === tab) ? "next-door" : "back-door",
              ]}
              aria-current={key === tab ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-xl border-2 px-4 font-semibold whitespace-nowrap -outline-offset-3",
                key === tab
                  ? "border-ink bg-sun text-ink"
                  : "border-input bg-card transition-colors duration-150 hover:border-primary hover:bg-primary hover:text-primary-foreground",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <ViewTransition
          key={tab}
          enter={{ "next-door": "next-door", "back-door": "back-door", default: "none" }}
          exit={{ "next-door": "next-door", "back-door": "back-door", default: "none" }}
          default="none"
        >
          <div>
            {rows.length ? (
              <ul className="grid gap-3">
                {rows.map(({ task, note }) => (
                  <Row key={task.id}>
                    <li className="doorstep">
                      <RoomSign id={task.id} category={task.category} className="p-0 sm:p-0">
                        <RoomLink
                          id={task.id}
                          title={task.title}
                          category={task.category}
                          className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-card p-4 sm:px-6 sm:py-5"
                        >
                          <span className="min-w-0 flex-1 basis-64">
                            <span className="block font-display text-lg wrap-anywhere">
                              {task.title}
                            </span>
                            <span className="block text-sm text-muted">
                              {task.community.name}
                              {["open", "in_progress"].includes(task.status) &&
                                `, due ${relativeTime(task.deadline)}`}
                            </span>
                          </span>
                          {note && (
                            <span className="rounded-full bg-ink px-2.5 py-1 text-sm font-semibold text-cream">
                              {note}
                            </span>
                          )}
                          <Status status={task.status} />
                          <Go className="ml-auto" />
                        </RoomLink>
                      </RoomSign>
                    </li>
                  </Row>
                ))}
              </ul>
            ) : (
              <Empty
                title={EMPTY[tab][0]}
                action={
                  tab === "posted" ? (
                    <ButtonLink href="/tasks/new">Ask for help</ButtonLink>
                  ) : (
                    <ButtonLink href="/explore">Explore requests</ButtonLink>
                  )
                }
              >
                {EMPTY[tab][1]}
              </Empty>
            )}
          </div>
        </ViewTransition>
      </div>
    </Page>
  );
}
