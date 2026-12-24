import type { Metadata } from "next";
import { Empty, PageHeader } from "@/components/shared/bits";
import { Filters } from "@/components/tasks/filters";
import { TaskList } from "@/components/tasks/task-list";
import { ButtonLink } from "@/components/ui/button";
import { Street } from "@/components/house/street";
import { assignRooms } from "@/lib/rooms";
import { exploreTasks, getMyCommunities, getSkills, requireProfile } from "@/lib/data";
import { explore } from "@/lib/validations";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Explore" };

export default async function Explore({ searchParams }: PageProps<"/explore">) {
  await requireProfile();
  const filters = explore.parse(await searchParams);
  const [communities, skills, { items, next }] = await Promise.all([
    getMyCommunities(),
    getSkills(),
    exploreTasks(filters),
  ]);

  const { after, afterId, q, ...rest } = filters;
  const active = Object.values(rest).filter(Boolean).length;
  const more = new URLSearchParams();
  for (const [key, value] of Object.entries({ q, ...rest, ...next }))
    if (value) more.set(key, value);

  const tenants = [...assignRooms(items)].map(([room, task]) => ({
    room,
    id: task.id,
    title: task.title,
    category: task.category,
    by: `${task.owner_name ?? "Former member"}, ${task.community_name}`,
  }));

  return (
    <Page className="gap-6">
      <PageHeader title="Explore">Find work worth joining in your communities.</PageHeader>
      <Filters
        key={JSON.stringify({ q, ...rest })}
        current={filters}
        communities={communities}
        skills={skills}
        active={active}
      />
      {tenants.length > 0 && <Street tenants={tenants} />}
      <section aria-label="Results" className="grid gap-4">
        <h2 className="sr-only">Results</h2>
        {items.length ? (
          <TaskList tasks={items} />
        ) : active || q || after ? (
          <Empty
            title="Nothing matches"
            action={
              <ButtonLink href="/explore" variant="secondary">
                Clear filters
              </ButtonLink>
            }
          >
            Try fewer filters or a different word.
          </Empty>
        ) : communities.length ? (
          <Empty
            title="No open requests yet"
            action={<ButtonLink href="/tasks/new">Ask for help</ButtonLink>}
          >
            Post something you&rsquo;re working on and get it started.
          </Empty>
        ) : (
          <Empty
            title="Join a community first"
            action={<ButtonLink href="/communities">Find a community</ButtonLink>}
          >
            Requests are only visible to members of the community they&rsquo;re posted in.
          </Empty>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {after && afterId && (
            <ButtonLink
              href={`/explore?${new URLSearchParams(
                Object.entries({ q, ...rest }).filter((entry): entry is [string, string] =>
                  Boolean(entry[1]),
                ),
              )}`}
              variant="ghost"
            >
              Back to the start
            </ButtonLink>
          )}
          {next && (
            <ButtonLink href={`/explore?${more}`} variant="secondary">
              Next page
            </ButtonLink>
          )}
        </div>
      </section>
    </Page>
  );
}
