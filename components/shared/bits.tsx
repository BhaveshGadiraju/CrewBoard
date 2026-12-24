import type { ReactNode } from "react";
import { ArrowRight, CircleCheck, CircleDashed, CircleDot, CircleX } from "lucide-react";
import { TASK_STATUS } from "@/lib/options";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-3xl wrap-anywhere sm:text-4xl">{title}</h1>
        {children && <div className="mt-2 max-w-[65ch] text-muted">{children}</div>}
      </div>
      {action}
    </header>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-card border border-border bg-card p-5 sm:p-6", className)}>
      {children}
    </div>
  );
}

export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="grid justify-items-start gap-2 rounded-card border border-dashed border-input/60 p-6 sm:p-8">
      <p className="font-display text-lg">{title}</p>
      {children && <p className="max-w-[60ch] text-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

const ICONS = {
  open: CircleDashed,
  in_progress: CircleDot,
  completed: CircleCheck,
  cancelled: CircleX,
};

export function Status({ status }: { status: keyof typeof TASK_STATUS }) {
  const Icon = ICONS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-semibold",
        status === "cancelled" ? "text-muted" : "text-primary",
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      {TASK_STATUS[status]}
    </span>
  );
}

/** Marks something that opens a page. It fills in when that is pointed at. */
export function Go({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("go", className)}>
      <ArrowRight className="size-4.5" strokeWidth={2.5} />
    </span>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-tint px-2.5 py-1 text-sm">{children}</span>;
}
