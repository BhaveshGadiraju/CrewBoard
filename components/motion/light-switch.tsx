"use client";

import { Moon, Sun } from "lucide-react";
import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";

export const THEME_KEY = "crewboard-theme";

function flip(event: MouseEvent<HTMLButtonElement>) {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  const apply = () => {
    root.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage can be blocked. The choice then lasts until the page closes.
    }
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !("startViewTransition" in document)) return apply();
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  root.style.setProperty("--switch-x", `${left + width / 2}px`);
  root.style.setProperty("--switch-y", `${top + height / 2}px`);
  try {
    document.startViewTransition({ update: apply, types: ["lights"] });
  } catch {
    apply(); // Older browsers don't know about types.
  }
}

/** The new light spreads out from the switch. */
export function LightSwitch({ className }: { className?: string }) {
  return (
    <Button variant="ghost" className={className} aria-label="Switch the lights" onClick={flip}>
      <Moon aria-hidden="true" className="size-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-5 dark:block" />
    </Button>
  );
}
