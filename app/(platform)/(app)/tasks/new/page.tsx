import type { Metadata } from "next";
import { Empty, PageHeader } from "@/components/shared/bits";
import { TaskForm } from "@/components/tasks/task-form";
import { ButtonLink } from "@/components/ui/button";
import { getMyCommunities, requireProfile } from "@/lib/data";
import { id } from "@/lib/validations";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Ask for help" };

export default async function NewTask({ searchParams }: PageProps<"/tasks/new">) {
  await requireProfile();
  const communities = await getMyCommunities();
  const community = id.safeParse((await searchParams).community);
  return (
    <Page>
      <PageHeader title="Ask for help">
        Say what you&rsquo;re making and who could help you finish it.
      </PageHeader>
      {communities.length ? (
        <TaskForm communityId={community.data} />
      ) : (
        <Empty
          title="Join a community first"
          action={<ButtonLink href="/communities">Find a community</ButtonLink>}
        >
          Requests are posted to a community, so its members can help.
        </Empty>
      )}
    </Page>
  );
}
