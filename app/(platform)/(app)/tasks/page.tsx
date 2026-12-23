import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader, Status } from "@/components/shared/bits";
import { ButtonLink } from "@/components/ui/button";
import { getMyWork, requireProfile } from "@/lib/data";
import type { TASK_STATUS } from "@/lib/options";
import { relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";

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
    <>
      <PageHeader title="My tasks" />
      <div className="grid gap-5">
        <nav aria-label="My tasks" className="flex gap-1 overflow-x-auto border-b border-border">
          {Object.entries(TABS).map(([key, label]) => (
            <Link
              key={key}
              href={`/tasks?tab=${key}`}
              aria-current={key === tab ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center border-b-2 px-3 -outline-offset-3",
                key === tab
                  ? "border-primary font-semibold text-primary"
                  : "border-transparent text-muted hover:text-foreground",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        {rows.length ? (
          <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
            {rows.map(({ task, note }) => (
              <li key={task.id}>
                <Link
                  href={`/tasks/${task.id}`}
                  className="flex flex-wrap items-center gap-x-6 gap-y-1 p-4 -outline-offset-3 hover:bg-tint/50 sm:px-5"
                >
                  <span className="min-w-0 flex-1 basis-64">
                    <span className="block text-lg font-semibold wrap-anywhere">{task.title}</span>
                    <span className="block text-sm text-muted">
                      {task.community.name}
                      {["open", "in_progress"].includes(task.status) &&
                        `, due ${relativeTime(task.deadline)}`}
                    </span>
                  </span>
                  {note && (
                    <span className="rounded-full bg-butter px-2.5 py-1 text-sm font-semibold text-ink">
                      {note}
                    </span>
                  )}
                  <Status status={task.status} />
                </Link>
              </li>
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
    </>
  );
}
