"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Compass, House, ListChecks, Menu, UserRound, UsersRound, X } from "lucide-react";
import { useLastList } from "@/components/motion/back-link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The floors of the house, top to bottom. */
const LINKS = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/tasks", label: "My tasks", icon: ListChecks },
  { href: "/communities", label: "Communities", icon: UsersRound },
  { href: "/profile", label: "Profile", icon: UserRound },
];

function useFloor() {
  const pathname = usePathname();
  return LINKS.findIndex(
    ({ href }) => pathname === href || (href === "/communities" && pathname.startsWith(href)),
  );
}

/** Riding the lift: down for a later destination, up for an earlier one. */
function ride(from: number, to: number) {
  if (from === to) return undefined;
  return [to > from ? "floor-down" : "floor-up"];
}

export function NavLinks() {
  const floor = useFloor();
  return (
    <nav aria-label="Main">
      <ul className="relative grid gap-1">
        <li
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 top-0 h-11 rounded-xl bg-sun motion-safe:transition-[translate,opacity] motion-safe:duration-500 motion-safe:ease-spring",
            floor < 0 && "opacity-0",
          )}
          style={{ translate: `0 ${Math.max(0, floor) * 3}rem` }}
        />
        {LINKS.map(({ href, label, icon: Icon }, i) => (
          <li key={href} className="relative">
            <Link
              href={href}
              transitionTypes={ride(floor, i)}
              aria-current={i === floor ? "page" : undefined}
              className={cn(
                "group flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold motion-safe:transition-colors",
                i === floor ? "text-ink" : "hover:bg-foreground/8",
              )}
            >
              <Icon
                aria-hidden="true"
                className="size-5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-spring motion-safe:group-hover:scale-115 motion-safe:group-hover:-rotate-8"
              />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The same five destinations within reach of a thumb. */
export function Dock() {
  const floor = useFloor();
  return (
    <nav
      aria-label="Quick"
      className="fixture-dock fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="relative mx-auto grid max-w-md grid-cols-5">
        <li
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0 left-0 w-1/5 rounded-xl bg-sun motion-safe:transition-[translate,opacity] motion-safe:duration-500 motion-safe:ease-spring",
            floor < 0 && "opacity-0",
          )}
          style={{ translate: `${Math.max(0, floor) * 100}% 0` }}
        />
        {LINKS.map(({ href, label, icon: Icon }, i) => (
          <li key={href} className="relative">
            <Link
              href={href}
              transitionTypes={ride(floor, i)}
              aria-current={i === floor ? "page" : undefined}
              className={cn(
                "grid min-h-13 place-items-center content-center gap-0.5 rounded-xl text-[0.6875rem] font-semibold motion-safe:transition-transform motion-safe:active:scale-90",
                i === floor && "text-ink",
              )}
            >
              <Icon aria-hidden="true" className="size-5" />
              <span className="max-[359px]:sr-only">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Notes which list a request was opened from, so "Back" returns there. */
export function ListMemory({ children }: { children: ReactNode }) {
  const remember = useLastList();
  return <div onClickCapture={remember}>{children}</div>;
}

/** The sidebar as a modal below 1024px. The native dialog handles Escape and focus return. */
export function MobileMenu({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  useEffect(() => dialog.current?.close(), [pathname]);
  return (
    <div className="lg:hidden">
      <Button
        variant="ghost"
        className="px-3"
        aria-label="Open menu"
        onClick={() => dialog.current?.showModal()}
      >
        <Menu aria-hidden="true" className="size-6" />
      </Button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="drawer m-0 h-dvh max-h-none w-80 max-w-[88vw] bg-card p-4 text-foreground"
      >
        <div className="mb-4 flex justify-end">
          <Button
            variant="ghost"
            className="px-3"
            aria-label="Close menu"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" className="size-6" />
          </Button>
        </div>
        {children}
      </dialog>
    </div>
  );
}
