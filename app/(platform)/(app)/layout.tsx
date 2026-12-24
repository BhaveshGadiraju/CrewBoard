import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, ChevronRight, LogOut, Plus } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { Dock, ListMemory, MobileMenu, NavLinks } from "@/components/layout/nav";
import { Fireflies } from "@/components/motion/fireflies";
import { LightSwitch } from "@/components/motion/light-switch";
import { FrontDoor } from "@/components/motion/page";
import { Avatar, Logo } from "@/components/shared/figure";
import { Button, ButtonLink } from "@/components/ui/button";
import { getMyCommunities, getUnreadCount, requireProfile } from "@/lib/data";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const me = await requireProfile();
  const [communities, unread] = await Promise.all([getMyCommunities(), getUnreadCount()]);

  const sidebar = (
    <div className="grid gap-6">
      <ButtonLink href="/tasks/new">
        <Plus aria-hidden="true" className="size-4" /> Ask for help
      </ButtonLink>
      <NavLinks />
      {communities.length > 0 && (
        <nav aria-labelledby="your-communities">
          <h2 id="your-communities" className="px-3 text-sm font-semibold text-muted">
            Your communities
          </h2>
          <ul className="mt-1">
            {communities.map((community) => (
              <li key={community.id}>
                <Link
                  href={`/communities/${community.slug}`}
                  className="nav-item flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 font-medium"
                >
                  <span className="min-w-0 wrap-anywhere">{community.name}</span>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="border-t border-border pt-4">
        <p className="flex items-center gap-3 px-3 font-semibold wrap-anywhere">
          <Avatar id={me.id} className="size-9" />
          {me.name}
        </p>
        <form action={signOut} className="mt-2">
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start gap-3 px-3 font-semibold"
          >
            <LogOut aria-hidden="true" className="size-5" /> Log out
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <FrontDoor>
      <div className="min-h-svh bg-background lg:grid lg:grid-cols-[17rem_1fr]">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <aside className="fixture-sidebar sticky top-0 hidden h-svh overflow-y-auto border-r border-border bg-card p-4 lg:block">
          <Link href="/dashboard" className="mb-6 flex min-h-11 items-center px-2 text-primary">
            <Logo />
          </Link>
          {sidebar}
        </aside>
        <div className="min-w-0">
          <header className="fixture-header sticky top-0 z-20 flex min-h-16 items-center justify-between gap-2 border-b border-border bg-background px-3 sm:px-8">
            <MobileMenu>{sidebar}</MobileMenu>
            <Link href="/dashboard" className="text-primary lg:hidden">
              <Logo compact />
            </Link>
            <div className="flex items-center gap-1.5 lg:ml-auto">
              <LightSwitch className="px-3" />
              <ButtonLink
                href="/notifications"
                variant="ghost"
                className="relative px-3"
                transitionTypes={["floor-up"]}
              >
                <Bell aria-hidden="true" className="size-5" />
                <span className="max-sm:sr-only">Inbox</span>
                {unread > 0 && (
                  <span
                    key={unread}
                    className="min-w-5 rounded-full motion-safe:animate-pop bg-coral px-1.5 text-center text-xs leading-5 font-bold text-ink max-sm:absolute max-sm:top-0 max-sm:right-0"
                  >
                    {unread > 99 ? "99+" : unread}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </ButtonLink>
            </div>
          </header>
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto grid max-w-5xl px-4 py-8 outline-none max-lg:pb-28 sm:px-8 sm:py-10"
          >
            <ListMemory>{children}</ListMemory>
          </main>
        </div>
        <Dock />
        <Fireflies />
      </div>
    </FrontDoor>
  );
}
