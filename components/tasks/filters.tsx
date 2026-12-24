"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useTransition, type ReactNode } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATEGORIES, KINDS } from "@/lib/options";
import type { ExploreParams } from "@/lib/validations";

type Option = { id: string; name: string };

function Filter({
  name,
  label,
  value,
  children,
}: {
  name: string;
  label: string;
  value?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <select
        id={id}
        name={name}
        defaultValue={value ?? ""}
        className="min-h-11 w-full rounded-xl border-2 border-input bg-card px-3 font-medium transition-colors duration-150 hover:border-primary hover:bg-tint"
      >
        {children}
      </select>
    </div>
  );
}

/** Filters live in the URL. Without JavaScript this is an ordinary GET form. */
export function Filters({
  current,
  communities,
  skills,
  active,
}: {
  current: ExploreParams;
  communities: Option[];
  skills: Option[];
  active: number;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  function apply() {
    if (!form.current) return;
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(form.current)) {
      if (typeof value === "string" && value.trim()) query.set(key, value.trim());
    }
    start(() => router.push(`/explore?${query}`, { scroll: false }));
  }

  return (
    <form
      ref={form}
      role="search"
      action="/explore"
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      onChange={(event) => {
        if (event.target instanceof HTMLSelectElement) apply();
      }}
    >
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search aria-hidden="true" className="absolute top-3.5 left-3.5 size-5 text-muted" />
          <input
            type="search"
            name="q"
            aria-label="Search requests"
            placeholder="Search requests"
            maxLength={100}
            defaultValue={current.q}
            className="min-h-12 w-full rounded-xl border-2 border-input/70 bg-card pr-3 pl-11 hover:border-primary focus:border-primary"
          />
        </div>
        <Button type="submit" className="min-h-12" disabled={pending}>
          Search
        </Button>
      </div>
      <details open={active > 0} className="group rounded-card border-2 border-input bg-card">
        <summary className="nav-item flex min-h-11 items-center gap-2 rounded-2xl px-4 font-semibold select-none">
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          Filter and sort
          {active > 0 && <span className="font-normal text-muted">({active} on)</span>}
          <ChevronDown
            aria-hidden="true"
            className="ml-auto size-5 group-open:rotate-180 motion-safe:transition-transform"
          />
        </summary>
        <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Filter name="community" label="Community" value={current.community}>
            <option value="">All of yours</option>
            {communities.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </Filter>
          <Filter name="category" label="Category" value={current.category}>
            <option value="">Any</option>
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </Filter>
          <Filter name="skill" label="Skill" value={current.skill}>
            <option value="">Any</option>
            {skills.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </Filter>
          <Filter name="kind" label="Type" value={current.kind}>
            <option value="">Any</option>
            {Object.entries(KINDS).map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </Filter>
          <Filter name="due" label="Due" value={current.due}>
            <option value="">Any time</option>
            <option value="7">Within a week</option>
            <option value="14">Within two weeks</option>
            <option value="30">Within a month</option>
          </Filter>
          <Filter name="status" label="Status" value={current.status}>
            <option value="">Open</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </Filter>
          <Filter name="matched" label="Skill match" value={current.matched}>
            <option value="">Everything</option>
            <option value="1">Only my matches</option>
          </Filter>
          <Filter name="sort" label="Sort by" value={current.sort}>
            <option value="">Newest</option>
            <option value="deadline">Due soonest</option>
          </Filter>
        </div>
      </details>
    </form>
  );
}
