import { ArrowRight } from "lucide-react";

export type Pointing = { title: string; by?: string; action: string; x: number; y: number };

/** A tag that follows the pointer over the house and says what a click does. */
export function HouseLabel({ title, by, action, x, y }: Pointing) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 w-56 rounded-xl border-3 border-ink bg-white p-3 text-ink shadow-lg"
      style={{
        top: y,
        left: `clamp(0.5rem, ${x - 112}px, calc(100% - 14.5rem))`,
        transform: `translateY(${y > 170 ? "calc(-100% - 18px)" : "22px"})`,
      }}
    >
      <p className="leading-snug font-bold wrap-anywhere">{title}</p>
      {by && <p className="mt-0.5 text-sm">{by}</p>}
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-sun px-2.5 py-1 text-sm font-bold">
        {action} <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.5} />
      </p>
    </div>
  );
}
