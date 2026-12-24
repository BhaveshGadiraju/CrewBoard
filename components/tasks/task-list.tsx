import { CircleCheckBig, Clock } from "lucide-react";
import { Row } from "@/components/motion/page";
import { RoomLink, RoomSign } from "@/components/motion/room";
import { Status, Tag } from "@/components/shared/bits";
import { Avatar, CrewSlots } from "@/components/shared/figure";
import { SaveButton } from "@/components/tasks/save-button";
import type { TaskSummary } from "@/lib/data";
import { KINDS } from "@/lib/options";
import { isSoon, relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";

function TaskRow({ task }: { task: TaskSummary }) {
  return (
    <li
      data-request={task.id}
      className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-spring motion-safe:hover:-translate-y-1 motion-safe:hover:-rotate-[0.35deg]"
    >
      <RoomSign id={task.id} category={task.category} className="relative flex gap-4 sm:p-6">
        <Avatar id={task.owner_id} className="max-sm:hidden" />
        <div className="grid min-w-0 flex-1 gap-2">
          <h3 className="pr-12 font-display text-xl leading-7 wrap-anywhere">
            <RoomLink
              id={task.id}
              title={task.title}
              category={task.category}
              className="after:absolute after:inset-0 after:rounded-card"
            >
              {task.title}
            </RoomLink>
          </h3>
          <p className="text-sm font-medium text-muted">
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
          <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-muted">
            {task.status === "open" ? (
              <span
                className={cn(
                  "flex items-center gap-1.5",
                  isSoon(task.deadline) && "font-bold text-foreground",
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
              <span className="flex items-center gap-1.5 font-bold text-foreground">
                <CircleCheckBig aria-hidden="true" className="size-4" />
                {task.matches === 1 ? "1 skill match" : `${task.matches} skill matches`}
              </span>
            )}
          </div>
        </div>
        <div className="absolute top-3 right-3 z-10 max-w-60">
          <SaveButton id={task.id} title={task.title} saved={task.saved} />
        </div>
      </RoomSign>
    </li>
  );
}

export function TaskList({ tasks }: { tasks: TaskSummary[] }) {
  return (
    <ul className="grid gap-3">
      {tasks.map((task) => (
        <Row key={task.id}>
          <TaskRow task={task} />
        </Row>
      ))}
    </ul>
  );
}
