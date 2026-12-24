"use client";

import { ArrowLeft, ArrowRight, Clock, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  ViewTransition,
  startTransition,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { HouseView } from "@/components/house/house";
import { HouseLabel, type Pointing } from "@/components/house/label";
import type { House, Pick } from "@/components/house/scene";
import { EXAMPLES } from "@/components/landing/examples";
import { LightSwitch } from "@/components/motion/light-switch";
import { Tag } from "@/components/shared/bits";
import { Logo } from "@/components/shared/figure";
import { Button, ButtonLink } from "@/components/ui/button";
import { ROOM_COLORS, type RoomName } from "@/lib/rooms";
import { cn } from "@/lib/utils";

const LIT = EXAMPLES.map((example) => example.room);

/** The front of the house. Look around, step into a room and see what a request is like. */
export function Hero() {
  const router = useRouter();
  const [inside, setInside] = useState<RoomName | null>(null);
  const [label, setLabel] = useState<Pointing | null>(null);
  const house = useRef<House | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const index = EXAMPLES.findIndex((example) => example.room === inside);
  const example = EXAMPLES[index];

  const step = (room: RoomName | null) => startTransition(() => setInside(room));
  const move = (by: number) =>
    step(EXAMPLES[(index + by + EXAMPLES.length) % EXAMPLES.length]?.room ?? null);

  function onPick(pick: Pick) {
    if (!pick) return step(null);
    if ("attic" in pick) return router.push("/signup");
    if (pick.room === inside) return house.current?.celebrate(pick.room);
    step(pick.room);
  }

  const open = Boolean(inside);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) opener.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    card.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") step(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section className="relative min-h-svh overflow-hidden bg-[linear-gradient(#93deff_30%,#c5f0ff)] text-ink [--ring:var(--color-ink)] max-md:min-h-[max(100svh,49rem)] dark:bg-[linear-gradient(#1d2b9e_20%,#2f4bdb)] dark:text-cream dark:[--ring:var(--color-sun)]">
      <HouseView
        frame="hero"
        sign="This room's free"
        rooms={LIT}
        inside={inside}
        onPick={onPick}
        onReady={(built) => (house.current = built)}
        onHover={(pick, x, y) => {
          if (!pick || inside) return setLabel(null);
          if ("attic" in pick)
            return setLabel({ title: "This room's free", action: "Sign up", x, y });
          const room = EXAMPLES.find((item) => item.room === pick.room);
          setLabel(room ? { title: room.title, by: room.by, action: "Look inside", x, y } : null);
        }}
      />
      {label && !inside && <HouseLabel {...label} />}
      <div className="pointer-events-none relative mx-auto max-w-[96rem] px-5 *:pointer-events-auto sm:px-10">
        <header className="flex items-center justify-between gap-4 py-5">
          <Logo className={cn(example && "rounded-xl bg-card px-3 py-1.5 text-foreground")} />
          <nav
            aria-label="Account"
            className="flex items-center gap-1 rounded-2xl bg-card p-1 text-foreground"
          >
            <LightSwitch className="px-3" />
            <ButtonLink href="/login" variant="ghost">
              Log in
            </ButtonLink>
            <ButtonLink href="/signup" className="max-sm:hidden">
              Sign up
            </ButtonLink>
          </nav>
        </header>
        {!example && (
          <ViewTransition enter="next-door" exit="back-door" default="none">
            <div className="max-w-xl pt-4 md:w-[44%] md:pt-[9vh]">
              <h1 className="font-display text-[clamp(2.4rem,5.4vw,5.25rem)] leading-[1.02]">
                Find a project that needs you tonight.
              </h1>
              <p className="mt-4 max-w-md text-lg leading-relaxed font-medium md:mt-6 md:text-xl">
                Every lit room is a project on campus that needs one more person. Knock, and ask to
                join.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <ButtonLink href="/signup" className="min-h-13 px-7 text-base">
                  Find your crew
                </ButtonLink>
                <Button
                  ref={opener}
                  variant="paper"
                  className="min-h-13 px-6 text-base"
                  onClick={() => step(LIT[0] ?? null)}
                >
                  Look inside <ArrowRight aria-hidden="true" className="size-5" />
                </Button>
              </div>
            </div>
          </ViewTransition>
        )}
      </div>
      {example && (
        <ViewTransition enter="next-door" exit="next-door" default="none">
          <div
            ref={card}
            tabIndex={-1}
            role="dialog"
            aria-label={`Example request: ${example.title}`}
            className="absolute inset-x-3 bottom-3 z-10 overflow-hidden rounded-3xl bg-card text-foreground shadow-xl outline-none md:top-1/2 md:right-10 md:bottom-auto md:left-auto md:w-100 md:-translate-y-1/2 lg:right-[7vw]"
          >
            <ViewTransition key={example.room} enter="lights-on" default="none">
              <div>
                <div
                  className="room p-5 sm:p-6"
                  style={{ "--room": ROOM_COLORS[example.room] } as CSSProperties}
                >
                  <p className="text-sm font-semibold">An example request</p>
                  <p className="mt-1 pr-10 font-display text-2xl leading-tight sm:text-3xl">
                    {example.title}
                  </p>
                  <p className="mt-2 text-sm font-medium">{example.by}</p>
                </div>
                <div className="grid gap-4 p-5 sm:p-6">
                  <p className="leading-relaxed">{example.detail}</p>
                  <p className="flex flex-wrap gap-2">
                    {example.skills.map((skill) => (
                      <Tag key={skill}>{skill}</Tag>
                    ))}
                  </p>
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    <Clock aria-hidden="true" className="size-4" /> Due {example.due}, takes{" "}
                    {example.time}
                  </p>
                </div>
              </div>
            </ViewTransition>
            <div className="flex gap-2 px-5 pb-5 sm:px-6 sm:pb-6">
              <ButtonLink href="/signup" className="flex-1">
                Sign up to help
              </ButtonLink>
              <Button
                variant="secondary"
                className="px-3"
                aria-label="Previous room"
                onClick={() => move(-1)}
              >
                <ArrowLeft aria-hidden="true" className="size-5" />
              </Button>
              <Button
                variant="secondary"
                className="px-3"
                aria-label="Next room"
                onClick={() => move(1)}
              >
                <ArrowRight aria-hidden="true" className="size-5" />
              </Button>
            </div>
            <Button
              variant="paper"
              className="absolute top-4 right-4 px-3"
              aria-label="Back outside"
              onClick={() => step(null)}
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>
        </ViewTransition>
      )}
    </section>
  );
}
