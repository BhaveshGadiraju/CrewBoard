export const CATEGORIES = [
  "Web Development",
  "Software Engineering",
  "Graphic Design",
  "UI/UX Design",
  "Writing and Content",
  "Marketing",
  "Research",
  "Event Support",
  "Other",
] as const;

export const KINDS = {
  request: "Request",
  collaboration: "Collaboration",
  volunteer: "Volunteering",
  project: "Project",
} as const;

export const TASK_STATUS = {
  open: "Open",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
} as const;
