"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ArrowLeft } from "lucide-react";

const LISTS: Record<string, string> = {
  "/dashboard": "Home",
  "/explore": "Explore",
  "/tasks": "My tasks",
  "/notifications": "Inbox",
};
const FALLBACK = { href: "/explore", label: "Explore" };
let from = FALLBACK;

/** Remembers the last list someone looked at, with its filters. Lives in the app layout. */
export function useLastList() {
  const pathname = usePathname();
  const label = LISTS[pathname] ?? (/^\/communities\/(?!new$)/.test(pathname) && "the community");
  return () => {
    if (label) from = { href: pathname + location.search, label };
  };
}

/** Steps back out of a request to the list it was opened from. */
export function BackLink() {
  const { href, label } = useSyncExternalStore(
    () => () => {},
    () => from,
    () => FALLBACK,
  );
  return (
    <Link
      href={href}
      transitionTypes={["walk-out"]}
      className="group nav-item -ml-3 flex min-h-11 items-center gap-2 justify-self-start rounded-xl px-3 font-bold text-primary"
    >
      <ArrowLeft
        aria-hidden="true"
        className="size-5 motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
      />
      Back to {label}
    </Link>
  );
}
