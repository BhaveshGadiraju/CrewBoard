import { ViewTransition, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * How a page arrives and leaves. Links choose a move with `transitionTypes`. Anything else,
 * such as loading finishing, simply turns the lights on. Styles are in app/globals.css.
 */
const MOVES = {
  "floor-down": "floor-down",
  "floor-up": "floor-up",
  "walk-in": "walk-in",
  "walk-out": "walk-out",
  "next-door": "next-door",
  "back-door": "back-door",
};

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition
      enter={{ ...MOVES, default: "lights-on" }}
      exit={{ ...MOVES, default: "none" }}
      default="none"
    >
      <div className={cn("grid min-w-0 gap-10", className)}>{children}</div>
    </ViewTransition>
  );
}

/** Between outside and inside: the landing page, signing in and the app itself. */
export function FrontDoor({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="door" exit="leaving" default="none">
      {children}
    </ViewTransition>
  );
}

/** A list row that slides to its new place, pops in or drops away. */
export function Row({ children, name }: { children: ReactNode; name?: string }) {
  return (
    <ViewTransition
      name={name}
      share="sign"
      enter="row-in"
      exit="row-out"
      update="auto"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
