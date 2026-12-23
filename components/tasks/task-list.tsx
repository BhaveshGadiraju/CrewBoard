import Link from "next/link";
import { Bookmark, CircleCheckBig, Clock } from "lucide-react";
import { setSaved } from "@/app/actions/crew";
import { Status, Tag } from "@/components/shared/bits";
import { Avatar, CrewSlots } from "@/components/shared/figure";
import { ActionButton } from "@/components/ui/form";
import type { TaskSummary } from "@/lib/data";
import { KINDS } from "@/lib/options";
import { isSoon, relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";

function TaskRow({ task }: { task: TaskSummary }) {
  return (
    <li className="relative flex gap-4 p-4 hover:bg-tint/50 sm:p-5">
      <Avatar id={task.owner_id} className="max-sm:hidden" />
      <div className="grid min-w-0 flex-1 gap-2">
        <h3 className="pr-12 text-lg leading-6 font-semibold wrap-anywhere">
          <Link href={`/tasks/${task.id}`} className="after:absolute after:inset-0">
            {task.title}
          </Link>
        </h3>
        <p className="text-sm text-muted">
          {task.owner_name ?? "Former member"} in {task.community_name},{" "}
          {KINDS[task.kind].toLowerCase()}
        </p>
        <p className="line-clamp-2 max-w-[70ch] wrap-anywhere">{task.description}</p>
        {task.skills.length > 0 && (
          <p className="flex flex-wrap gap-1.5">
            {task.skills.slice(0, 5).map((skill) => (
              <Tag key={skill}>{skill}</Tag>
            ))}
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          {task.status === "open" ? (
            <span
              className={cn(
                "flex items-center gap-1.5",
                isSoon(task.deadline) && "font-semibold text-foreground",
              )}
            >
              <Clock aria-hidden="true" className="size-4" />
              Due {relativeTime(task.deadline)}
            </span>
          ) : (
            <Status status={task.status} />
          )}
          <CrewSlots joined={task.team_size} needed={task.contributors_needed} />
          {task.matches > 0 && (
            <span className="flex items-center gap-1.5 font-semibold text-primary">
              <CircleCheckBig aria-hidden="true" className="size-4" />
              {task.matches === 1 ? "1 skill match" : `${task.matches} skill matches`}
            </span>
          )}
        </div>
      </div>
      <div className="absolute top-3 right-3 z-10 max-w-60">
        <ActionButton
          action={setSaved}
          values={{ taskId: task.id, saved: String(!task.saved) }}
          variant="ghost"
          className="px-3"
          label={`${task.saved ? "Remove from saved" : "Save"}: ${task.title}`}
        >
          <Bookmark
            aria-hidden="true"
            className={cn("size-5", task.saved && "fill-current text-primary")}
          />
        </ActionButton>
      </div>
    </li>
  );
}

export function TaskList({ tasks }: { tasks: TaskSummary[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}
