"use client";

import { Star } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { setSaved } from "@/app/actions/crew";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/form";
import type { ActionResult } from "@/lib/result";
import { cn } from "@/lib/utils";

/** Puts a star in the room's window straight away, and takes it back if saving fails. */
export function SaveButton({ id, title, saved }: { id: string; title?: string; saved: boolean }) {
  const [on, setOn] = useOptimistic(saved);
  const [problem, setProblem] = useState<ActionResult | null>(null);
  const [, start] = useTransition();
  return (
    <>
      <Button
        variant={title ? "ghost" : "secondary"}
        className={cn(title && "px-3")}
        aria-label={title && `${on ? "Remove from saved" : "Save"}: ${title}`}
        onClick={() =>
          start(async () => {
            setOn(!on);
            const data = new FormData();
            data.set("taskId", id);
            data.set("saved", String(!on));
            const result = await setSaved(data).catch(() => null);
            setProblem(
              result?.ok
                ? null
                : (result ?? {
                    ok: false,
                    code: "INTERNAL",
                    message: "That didn't save. Check your connection and try again.",
                  }),
            );
          })
        }
      >
        <Star
          key={String(on)}
          aria-hidden="true"
          className={cn(
            "size-5",
            on && "fill-sun stroke-ink motion-safe:animate-pop dark:stroke-current",
          )}
        />
        {!title && (on ? "Saved" : "Save")}
      </Button>
      {problem && <Notice result={problem} />}
    </>
  );
}
