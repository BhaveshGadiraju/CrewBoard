"use client";

import {
  ViewTransition,
  startTransition,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Check, Clock } from "lucide-react";
import { Avatar, CrewSlots } from "@/components/shared/figure";
import { cn } from "@/lib/utils";

const MAYA = "maya-film";
const ELI = "eli-design";

function Person({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Avatar id={id} />
      <div className="min-w-0">
        <p className="font-semibold">{name}</p>
        <p className="text-muted">{children}</p>
      </div>
    </div>
  );
}

const STEPS: { name: string; line: string; panel: ReactNode }[] = [
  {
    name: "Post",
    line: "Maya runs the film club. She says what she needs, which skills fit and when it's due.",
    panel: (
      <>
        <p className="font-display text-2xl">Poster for Friday&rsquo;s film night</p>
        <p className="mt-2 text-muted">
          One A3 poster for a double feature. We have stills and a rough idea, and we need someone
          with an eye for type.
        </p>
        <p className="mt-4 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-tint px-2.5 py-1">graphic design</span>
          <span className="rounded-full bg-tint px-2.5 py-1">illustration</span>
        </p>
        <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-4" /> Due in 4 days
          </span>
          <CrewSlots joined={0} needed={1} />
        </p>
      </>
    ),
  },
  {
    name: "Apply",
    line: "Eli wants a first portfolio piece. The request matches his skills, so he sends a short note.",
    panel: (
      <>
        <p className="mb-5 font-display text-2xl">1 person wants to help</p>
        <Person id={ELI} name="Eli">
          I made the posters for our spring play and I&rsquo;m free on Wednesday. Could I try a
          hand-lettered title?
        </Person>
      </>
    ),
  },
  {
    name: "Team up",
    line: "Maya accepts. The work starts, and a private discussion opens for the two of them.",
    panel: (
      <div className="grid gap-5">
        <Person id={MAYA} name="Maya">
          Yes to hand lettering! Stills are in the club folder.
        </Person>
        <Person id={ELI} name="Eli">
          First draft tonight. Going for popcorn yellow.
        </Person>
        <p className="border-t border-border pt-4 text-sm text-muted">
          <CrewSlots joined={1} needed={1} />
        </p>
      </div>
    ),
  },
  {
    name: "Finish",
    line: "The poster goes up. Maya marks it complete, and it joins the history on both profiles.",
    panel: (
      <>
        <p className="flex items-center gap-2 font-semibold text-primary">
          <Check aria-hidden="true" className="size-5" /> Completed
        </p>
        <p className="mt-2 font-display text-2xl">Poster for Friday&rsquo;s film night</p>
        <div className="mt-5 grid gap-4">
          <Person id={ELI} name="Eli">
            Designed the poster
          </Person>
          <Person id={MAYA} name="Maya">
            Posted the request
          </Person>
        </div>
      </>
    ),
  },
];

export function Story() {
  const [step, setStep] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (step + move + STEPS.length) % STEPS.length;
    startTransition(() => setStep(next));
    tabs.current[next]?.focus();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <div role="tablist" aria-label="Follow one request" className="grid content-start gap-2">
        {STEPS.map(({ name, line }, i) => (
          <button
            key={name}
            ref={(element) => {
              tabs.current[i] = element;
            }}
            role="tab"
            type="button"
            id={`story-tab-${i}`}
            aria-selected={i === step}
            aria-controls="story-panel"
            tabIndex={i === step ? 0 : -1}
            onClick={() => startTransition(() => setStep(i))}
            onKeyDown={onKeyDown}
            className={cn(
              "rounded-card border-2 p-5 text-left",
              i === step
                ? "border-primary bg-card text-foreground"
                : "nav-item border-input/60 text-muted hover:border-primary hover:text-foreground",
            )}
          >
            <span className="flex items-center gap-3 font-display text-2xl">
              <span
                aria-hidden="true"
                className={cn(
                  "size-3 rounded-full border-2 border-primary",
                  i <= step && "bg-primary",
                )}
              />
              {name}
            </span>
            <span className={cn("mt-2 block max-w-md pl-6", i !== step && "max-lg:hidden")}>
              {line}
            </span>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="story-panel"
        aria-labelledby={`story-tab-${step}`}
        tabIndex={0}
        className="flex min-h-96 items-center rounded-3xl bg-night p-5 sm:p-10"
      >
        <ViewTransition key={step} enter="next-door" exit="back-door" default="none">
          <div className="w-full rounded-card bg-card p-6 sm:p-8">{STEPS[step]?.panel}</div>
        </ViewTransition>
      </div>
    </div>
  );
}
