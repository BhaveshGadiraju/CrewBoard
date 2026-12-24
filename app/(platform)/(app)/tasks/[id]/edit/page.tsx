import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/bits";
import { TaskForm } from "@/components/tasks/task-form";
import { getTask, requireProfile } from "@/lib/data";
import { id } from "@/lib/validations";
import { Page } from "@/components/motion/page";

export const metadata: Metadata = { title: "Edit request" };

export default async function EditTask({ params }: PageProps<"/tasks/[id]/edit">) {
  const me = await requireProfile();
  const taskId = id.safeParse((await params).id);
  const task = taskId.success ? await getTask(taskId.data) : null;
  if (!task || task.owner_id !== me.id) notFound();
  if (!["open", "in_progress"].includes(task.status)) redirect(`/tasks/${task.id}`);
  return (
    <Page>
      <PageHeader title="Edit request" />
      <TaskForm task={task} />
    </Page>
  );
}
