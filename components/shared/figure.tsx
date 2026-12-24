import { cn } from "@/lib/utils";

const HEAD = { cx: -39, cy: -153, r: 36 };
const BODY =
  "M-137-82 Q-154-105-126-117 Q-57-80 45-125 Q78-139 84-109 Q87-94 69-83 Q4-50 0-16 Q-3 5-28-4 Q-89-22-137-82Z";
const CREW = ["fill-coral", "fill-sun", "fill-[#7fd4ff]", "fill-leaf"];

/** Four people gathering around one piece of work. */
export function CrewMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-200 -200 400 400" className={cn("-rotate-12", className)}>
      {CREW.map((color, i) => (
        <g key={color} transform={`rotate(${90 * i})`}>
          <g
            className={cn(color, "motion-safe:animate-gather")}
            style={{ animationDelay: `${i * 110}ms` }}
          >
            <circle {...HEAD} />
            <path d={BODY} />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** `compact` leaves only the symbol on the narrowest phones. Screen readers still get the name. */
export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2 font-display text-xl", className)}>
      <svg
        aria-hidden="true"
        viewBox="-200 -200 400 400"
        className="size-8 -rotate-12 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-spring [a:hover_&]:rotate-78"
      >
        {["#ff6a4d", "#f5b700", "#2f7de1", "#2fa85a"].map((color, i) => (
          <g key={color} fill={color} transform={`rotate(${90 * i})`}>
            <circle {...HEAD} />
            <path d={BODY} />
          </g>
        ))}
      </svg>
      <span className={cn(compact && "max-[359px]:sr-only")}>Crewboard</span>
    </span>
  );
}

const LOOKS = [
  "bg-leaf text-ink",
  "bg-sun text-ink",
  "bg-coral text-ink",
  "bg-[#7fd4ff] text-ink",
  "bg-[#ffadd0] text-ink",
  "bg-lilac text-ink",
];

function lookFor(id: string) {
  let sum = 0;
  for (const char of id) sum = (sum * 31 + char.charCodeAt(0)) >>> 0;
  return LOOKS[sum % LOOKS.length];
}

/** A steady figure for each person. Decorative, so always show their name nearby. */
export function Avatar({ id, className }: { id: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-10 shrink-0 overflow-hidden rounded-full",
        lookFor(id),
        className,
      )}
    >
      <svg viewBox="0 0 40 40" className="size-full fill-current">
        <circle cx="20" cy="15.5" r="6.5" />
        <path d="M6 42c0-11 6-16.5 14-16.5S34 31 34 42Z" />
      </svg>
    </span>
  );
}

const SLOTS = ["fill-leaf", "fill-sun", "fill-coral"];

/** One figure per place on the crew: filled once someone joins. */
export function CrewSlots({ joined, needed }: { joined: number; needed: number }) {
  const places = Math.max(joined, needed);
  const shown = Math.min(places, 6);
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="flex">
        {Array.from({ length: shown }, (_, i) => (
          <svg
            key={i}
            viewBox="0 0 20 20"
            className={cn(
              "size-5 stroke-foreground/70",
              i > 0 && "-ml-1",
              i < joined ? cn(SLOTS[i % SLOTS.length], "motion-safe:animate-pop") : "fill-card",
            )}
          >
            <circle cx="10" cy="6" r="3.4" strokeWidth="1.2" />
            <path d="M3.5 18c0-5 2.6-7.2 6.5-7.2s6.5 2.2 6.5 7.2Z" strokeWidth="1.2" />
          </svg>
        ))}
      </span>
      <span>
        {joined} of {places} joined
      </span>
    </span>
  );
}
