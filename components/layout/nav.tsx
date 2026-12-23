"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Compass, House, ListChecks, Menu, UserRound, UsersRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/tasks", label: "My tasks", icon: ListChecks },
  { href: "/communities", label: "Communities", icon: UsersRound },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      <ul className="grid gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const current =
            pathname === href || (href === "/communities" && pathname.startsWith(href));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 motion-safe:transition-colors",
                  current ? "bg-tint font-semibold text-primary" : "hover:bg-foreground/5",
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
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
        className="m-0 h-dvh max-h-none w-80 max-w-[88vw] bg-card p-4 text-foreground"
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
