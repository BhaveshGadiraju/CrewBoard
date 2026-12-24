"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Makes sure every click counts. React ignores events for the instant in which the browser
 * takes its picture for a page transition. Left alone, a button would do nothing, and a link
 * or form would reload the page. This notices a click React never saw and delivers it again
 * on the next frame, once React is listening.
 */
export function EveryClick({ children }: { children: ReactNode }) {
  const app = useRef<HTMLDivElement>(null);
  const seen = useRef<Event>(null);

  useEffect(() => {
    let tries = 0;
    // The window hears a click after React does, and before the browser acts on it.
    const onClick = (event: MouseEvent) => {
      const { target } = event;
      if (event === seen.current || event.defaultPrevented) {
        tries = 0;
        return;
      }
      if (!(target instanceof Element) || !app.current?.contains(target)) return;
      // Opening something in a new tab is the browser's job.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (target.closest("a[target]") || tries++ > 60) return;
      event.preventDefault();
      requestAnimationFrame(() =>
        target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })),
      );
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  return (
    <div
      ref={app}
      className="contents"
      onClickCapture={(event) => {
        seen.current = event.nativeEvent;
      }}
    >
      {children}
    </div>
  );
}
