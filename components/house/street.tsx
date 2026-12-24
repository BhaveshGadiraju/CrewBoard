"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HouseView } from "@/components/house/house";
import type { House, Pick } from "@/components/house/scene";
import { rememberRoom } from "@/components/motion/room";
import type { RoomName } from "@/lib/rooms";

export type Tenant = { room: RoomName; id: string; title: string; category: string; by: string };

/** Explore's house. Every lit room is a request from the list below it. */
export function Street({ tenants }: { tenants: Tenant[] }) {
  const router = useRouter();
  const [inside, setInside] = useState<RoomName | null>(null);
  const [label, setLabel] = useState<{ tenant: Tenant; x: number; y: number } | null>(null);
  const house = useRef<House | null>(null);
  const leaving = useRef(0);
  const find = (pick: Pick) =>
    pick && "room" in pick ? tenants.find((tenant) => tenant.room === pick.room) : undefined;

  // Pointing at a card in the list swings the lamp in its room.
  useEffect(() => {
    const over = (event: PointerEvent) => {
      const card = event.target instanceof Element && event.target.closest("[data-request]");
      const id = card instanceof HTMLElement ? card.dataset.request : undefined;
      if (id) house.current?.hover(tenants.find((tenant) => tenant.id === id)?.room ?? null);
    };
    document.addEventListener("pointerover", over, { passive: true });
    return () => document.removeEventListener("pointerover", over);
  }, [tenants]);
  useEffect(() => () => clearTimeout(leaving.current), []);

  function onPick(pick: Pick) {
    if (inside) return;
    if (pick && "attic" in pick) return router.push("/tasks/new", { transitionTypes: ["walk-in"] });
    const tenant = find(pick);
    if (!tenant) return;
    rememberRoom(tenant.id, tenant);
    router.prefetch(`/tasks/${tenant.id}`);
    setLabel(null);
    setInside(tenant.room);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    leaving.current = window.setTimeout(
      () => router.push(`/tasks/${tenant.id}`, { transitionTypes: ["walk-in"] }),
      calm ? 0 : 620,
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative h-72 overflow-hidden rounded-3xl bg-[linear-gradient(#93deff,#c5f0ff)] sm:h-96 dark:bg-[linear-gradient(#2438bb,#2f4bdb)]"
    >
      <HouseView
        frame="street"
        sign="Ask for help"
        rooms={tenants.map((tenant) => tenant.room)}
        inside={inside}
        onPick={onPick}
        onReady={(built) => (house.current = built)}
        onHover={(pick, x, y) => {
          const tenant = find(pick);
          setLabel(tenant ? { tenant, x, y } : null);
        }}
      />
      {label && (
        <div
          className="pointer-events-none absolute z-10 w-56 rounded-xl bg-white p-3 text-ink shadow-lg"
          style={{
            top: label.y,
            left: `clamp(0.5rem, ${label.x - 112}px, calc(100% - 14.5rem))`,
            transform: `translateY(${label.y > 150 ? "calc(-100% - 18px)" : "22px"})`,
          }}
        >
          <p className="leading-snug font-bold wrap-anywhere">{label.tenant.title}</p>
          <p className="mt-0.5 text-sm">{label.tenant.by}</p>
        </div>
      )}
    </div>
  );
}
