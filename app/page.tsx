import { Sprout } from "lucide-react";

function CrewMark() {
  return (
    <svg aria-hidden="true" viewBox="-200 -200 400 400" className="w-full -rotate-12">
      {["fill-primary", "fill-butter", "fill-apricot", "fill-mint"].map((color, i) => (
        <g key={color} transform={`rotate(${90 * i})`} className={color}>
          <circle cx="-39" cy="-153" r="36" />
          <path d="M-137-82 Q-154-105-126-117 Q-57-80 45-125 Q78-139 84-109 Q87-94 69-83 Q4-50 0-16 Q-3 5-28-4 Q-89-22-137-82Z" />
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  return (
    <div className="mx-auto flex min-h-svh max-w-7xl flex-col px-6 sm:px-12">
      <header className="flex items-center justify-between border-b border-border py-6">
        <div className="flex items-center gap-2 text-2xl font-bold tracking-tighter">
          <Sprout aria-hidden="true" className="size-7 text-primary" />
          Crewboard
        </div>
        <span className="flex items-center gap-2 text-sm text-muted">
          <span className="size-2 rounded-full bg-primary" />
          Coming soon
        </span>
      </header>
      <main className="grid flex-1 items-center gap-10 py-12 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="text-[clamp(2.75rem,7.3vw,6.5rem)] leading-[0.99] font-semibold tracking-[-0.065em]">
            Good people.
            <br />
            Great things.
            <br />
            <em className="font-serif font-normal text-primary">Together.</em>
          </h1>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-muted">
            Find a designer for your club, join a side project, or lend a hand at an event.
            Crewboard brings people on campus together to get things done.
          </p>
        </div>
        <div className="mx-auto w-2/3 md:w-full">
          <CrewMark />
        </div>
      </main>
    </div>
  );
}
