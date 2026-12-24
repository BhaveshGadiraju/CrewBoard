import type { Metadata } from "next";
import Link from "next/link";
import { markRead } from "@/app/actions/crew";
import { Empty, PageHeader } from "@/components/shared/bits";
import { ActionButton } from "@/components/ui/form";
import { getInbox, requireProfile } from "@/lib/data";
import { relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import { Page, Row } from "@/components/motion/page";

export const metadata: Metadata = { title: "Inbox" };

type Item = Awaited<ReturnType<typeof getInbox>>[number];

function describe(item: Item) {
  const who = item.actor?.name ?? "Someone";
  const text: Record<Item["kind"], string> = {
    application: `${who} wants to help with`,
    accepted: `${who} said yes. The team is growing on`,
    rejected: "You weren't chosen this time for",
    invitation: `${who} invited you to join`,
    update: `${who} shared an update on`,
    comment: `${who} sent a message in`,
    completed: `${who} marked this complete:`,
    cancelled: "This request was cancelled:",
    left: `${who} left the team for`,
    join_request: `${who} asked to join`,
    join_approved: "You're in! Welcome to",
  };
  return text[item.kind];
}

export default async function Inbox() {
  await requireProfile();
  const items = await getInbox();
  return (
    <Page>
      <PageHeader
        title="Inbox"
        action={
          items.some((item) => !item.read_at) ? (
            <ActionButton action={markRead} values={{}}>
              Mark all as read
            </ActionButton>
          ) : undefined
        }
      />
      {items.length ? (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
          {items.map((item) => (
            <Row key={item.id}>
              <li
                className={cn(
                  "flex flex-wrap items-center gap-x-4 gap-y-1 p-4 motion-safe:transition-colors motion-safe:duration-700 sm:px-5",
                  !item.read_at && "bg-tint",
                )}
              >
                <div className="min-w-0 flex-1 basis-56">
                  <p className="wrap-anywhere">
                    {describe(item)}{" "}
                    <Link
                      transitionTypes={["walk-in"]}
                      href={
                        item.task
                          ? `/tasks/${item.task.id}`
                          : `/communities/${item.community?.slug}`
                      }
                      className="font-semibold underline underline-offset-4"
                    >
                      {item.task?.title ?? item.community?.name}
                    </Link>
                  </p>
                  <p className="text-sm text-muted">
                    {relativeTime(item.created_at)}
                    {!item.read_at && <span className="sr-only">, unread</span>}
                  </p>
                </div>
                {!item.read_at && (
                  <ActionButton
                    action={markRead}
                    values={{ notificationId: item.id }}
                    variant="ghost"
                  >
                    Mark as read
                  </ActionButton>
                )}
              </li>
            </Row>
          ))}
        </ul>
      ) : (
        <Empty title="Nothing new">Applications, decisions and team messages arrive here.</Empty>
      )}
    </Page>
  );
}
