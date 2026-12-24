"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ViewTransition, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { ROOM_COLORS, roomFor } from "@/lib/rooms";
import { cn } from "@/lib/utils";

type Sign = { title: string; category: string };

/** Signs of requests someone opened, so the next page can show one before its data arrives. */
const seen = new Map<string, Sign>();
export const rememberRoom = (id: string, sign: Sign) => seen.set(id, sign);

export function RoomLink({
  id,
  title,
  category,
  children,
  ...props
}: Sign & { id: string; children: ReactNode } & Omit<ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      href={`/tasks/${id}`}
      transitionTypes={["walk-in"]}
      onClick={() => rememberRoom(id, { title, category })}
      {...props}
    >
      {children}
    </Link>
  );
}

/** The colored sign at the top of a request. A request's card on any list turns into it. */
export function RoomSign({
  id,
  category,
  className,
  children,
}: {
  id: string;
  category: string;
  className?: string;
  children: ReactNode;
}) {
  const style: CSSProperties & { "--room": string } = {
    "--room": ROOM_COLORS[roomFor(category)],
  };
  return (
    <ViewTransition name={`room-${id}`} share="sign" default="none">
      <div style={style} className={cn("room rounded-card p-5 sm:p-7", className)}>
        {children}
      </div>
    </ViewTransition>
  );
}

/** While a request loads, its sign is already up and the room's lights are warming. */
export function RoomLoading() {
  const { id } = useParams<{ id: string }>();
  const sign = seen.get(id);
  return (
    <div role="status" className="grid gap-8">
      {sign ? <span className="sr-only">Loading</span> : <h1 className="sr-only">Loading</h1>}
      <RoomSign id={id} category={sign?.category ?? "Other"} className="grid min-h-36 gap-4">
        {sign ? (
          <h1 className="font-display text-3xl wrap-anywhere sm:text-4xl">{sign.title}</h1>
        ) : (
          <span className="h-10 w-2/3 rounded-lg bg-tint motion-safe:animate-flicker" />
        )}
        <span className="h-5 w-40 rounded-lg bg-tint motion-safe:animate-flicker" />
      </RoomSign>
      <div className="grid gap-8 lg:grid-cols-[1fr_19rem]">
        <div className="h-56 rounded-card bg-tint motion-safe:animate-flicker" />
        <div className="h-72 rounded-card bg-card motion-safe:animate-flicker [animation-delay:300ms]" />
      </div>
    </div>
  );
}
