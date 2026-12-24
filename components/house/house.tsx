"use client";

import { useEffect, useRef, useState } from "react";
import type { House, Pick } from "@/components/house/scene";
import type { RoomName } from "@/lib/rooms";
import { cn } from "@/lib/utils";

const isNight = () => document.documentElement.dataset.theme === "dark";

/**
 * The 3D house. It loads after the page, and everything it shows is also ordinary text and
 * links nearby, so nothing is lost where 3D isn't available.
 */
export function HouseView({
  rooms,
  frame,
  sign,
  inside,
  onPick,
  onHover,
  onReady,
  className,
}: {
  rooms: RoomName[];
  frame: "hero" | "street";
  sign: string;
  /** The room the camera is in. */
  inside: RoomName | null;
  onPick: (pick: Pick) => void;
  onHover?: (pick: Pick, x: number, y: number) => void;
  onReady?: (house: House | null) => void;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [house, setHouse] = useState<House | null>(null);
  const latest = useRef({ rooms, onPick, onHover, onReady });
  useEffect(() => {
    latest.current = { rooms, onPick, onHover, onReady };
  });

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let built: House | undefined;
    const leaving = new AbortController();
    const theme = new MutationObserver(() => built?.night(isNight()));
    import("@/components/house/scene")
      .then(({ createHouse }) =>
        createHouse(
          element,
          {
            lit: new Set(latest.current.rooms),
            night: isNight(),
            frame,
            sign,
            still: matchMedia("(prefers-reduced-motion: reduce)").matches,
            onPick: (pick) => latest.current.onPick(pick),
            onHover: (pick, x, y) => latest.current.onHover?.(pick, x, y),
          },
          leaving.signal,
        ),
      )
      .then((house) => {
        built = house;
        // The lights may have been switched while it was being built.
        built.night(isNight());
        theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
        setHouse(built);
        latest.current.onReady?.(built);
      })
      // No WebGL, or the download failed. The painted sky and the page's own content remain.
      .catch(() => {
        if (!leaving.signal.aborted) latest.current.onReady?.(null);
      });
    return () => {
      leaving.abort();
      theme.disconnect();
      built?.dispose();
      setHouse(null);
    };
  }, [frame, sign]);

  const key = rooms.join();
  useEffect(() => house?.light(new Set(latest.current.rooms)), [house, key]);
  useEffect(() => house?.enter(inside), [house, inside]);

  return (
    <div
      ref={host}
      className={cn(
        "absolute inset-0 overflow-hidden transition-opacity duration-700",
        house ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
