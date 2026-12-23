import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Story } from "@/components/landing/story";
import { CrewMark, Logo } from "@/components/shared/figure";
import { ButtonLink } from "@/components/ui/button";

const PEOPLE = [
  {
    who: "You need a hand",
    what: "Post what you're making and the skills that would help. Read each application and choose who joins.",
  },
  {
    who: "You want to make things",
    what: "Browse open requests in your communities, matched to your skills. Finished work builds your profile.",
  },
  {
    who: "You run the group",
    what: "Approve who gets in, share the admin work and handle reports, so your community stays yours.",
  },
];

const PROMISES = [
  ["Requests stay in the community.", "Only approved members can see what's posted there."],
  ["Discussions stay with the team.", "Applicants and other members can't read them."],
  ["You decide who joins.", "Nobody lands on your project without your say, or theirs."],
];

export default function Home() {
  return (
    <>
      <main>
        <div className="bg-forest text-cream [--color-ring:var(--color-butter)]">
          <div className="mx-auto max-w-7xl px-5 sm:px-10">
            <header className="flex items-center justify-between gap-4 py-5">
              <Logo />
              <nav aria-label="Account" className="flex items-center gap-1 sm:gap-3">
                <ButtonLink href="/login" variant="ghost" className="hover:bg-cream/10">
                  Log in
                </ButtonLink>
                <ButtonLink href="/signup" variant="bright" className="max-sm:hidden">
                  Sign up
                </ButtonLink>
              </nav>
            </header>
            <div className="grid items-center gap-10 pt-10 pb-16 md:grid-cols-[1.35fr_1fr] md:pt-16 md:pb-24">
              <div>
                <h1 className="font-display text-[clamp(2.75rem,7.6vw,6.75rem)] leading-[0.95] font-semibold tracking-[-0.045em]">
                  Good people.
                  <br />
                  Great things.
                  <br />
                  <em className="font-serif font-normal tracking-[-0.05em] text-butter">
                    Together.
                  </em>
                </h1>
                <p className="mt-7 max-w-lg text-lg leading-relaxed text-cream/85 sm:text-xl">
                  Find a designer for your club, join a side project or lend a hand at an event.
                  Crewboard brings people on campus together to get things done.
                </p>
                <div className="mt-9 flex flex-wrap gap-3">
                  <ButtonLink href="/signup" variant="bright" className="min-h-12 px-6 text-base">
                    Find your crew <ArrowRight aria-hidden="true" className="size-5" />
                  </ButtonLink>
                  <ButtonLink
                    href="#how"
                    variant="ghost"
                    className="min-h-12 border border-cream/40 px-6 text-base hover:bg-cream/10"
                  >
                    See how it works
                  </ButtonLink>
                </div>
              </div>
              <CrewMark className="mx-auto w-3/5 md:w-full" />
            </div>
          </div>
        </div>

        <section id="how" className="mx-auto max-w-7xl px-5 py-20 sm:px-10 md:py-28">
          <h2 className="max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Follow one poster from &ldquo;help!&rdquo; to the wall
          </h2>
          <p className="mt-4 mb-12 max-w-xl text-lg text-muted">
            An example of how a request moves through Crewboard. Pick a step.
          </p>
          <Story />
        </section>

        <section aria-labelledby="who" className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-10 md:grid-cols-[1fr_1.6fr] md:py-28">
            <h2 id="who" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              There&rsquo;s a place for you
            </h2>
            <dl className="divide-y divide-border">
              {PEOPLE.map(({ who, what }) => (
                <div
                  key={who}
                  className="grid gap-2 py-6 first:pt-0 last:pb-0 sm:grid-cols-[1fr_1.4fr] sm:gap-8"
                >
                  <dt className="font-display text-2xl font-semibold">{who}</dt>
                  <dd className="text-lg leading-relaxed text-muted">{what}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="trust" className="mx-auto max-w-7xl px-5 py-20 sm:px-10 md:py-28">
          <h2
            id="trust"
            className="max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl"
          >
            Built for people who know each other
          </h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {PROMISES.map(([title, detail]) => (
              <li key={title} className="border-t-2 border-primary pt-4">
                <p className="text-lg font-semibold">{title}</p>
                <p className="mt-1 text-muted">{detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-butter text-ink [--color-ring:var(--color-ink)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-5 py-16 sm:px-10">
            <h2 className="max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              What are you making next?
            </h2>
            <ButtonLink
              href="/signup"
              className="min-h-12 bg-ink px-6 text-base text-cream hover:bg-forest"
            >
              Create your account
            </ButtonLink>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-10">
        <Logo className="text-primary" />
        <Link href="/login" className="flex min-h-11 items-center text-muted hover:text-foreground">
          Log in
        </Link>
      </footer>
    </>
  );
}
