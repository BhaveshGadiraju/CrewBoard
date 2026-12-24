import { Page } from "@/components/motion/page";

/** Three dark rooms whose lights flicker on, sized like the cards that replace them. */
export default function Loading() {
  return (
    <Page>
      <div role="status" className="grid gap-4">
        <span className="sr-only">Loading</span>
        <div className="mb-6 h-10 w-56 rounded-xl bg-tint motion-safe:animate-flicker" />
        <div className="h-40 rounded-card bg-tint motion-safe:animate-flicker" />
        <div className="h-40 rounded-card bg-tint motion-safe:animate-flicker [animation-delay:250ms]" />
        <div className="h-40 rounded-card bg-tint motion-safe:animate-flicker [animation-delay:500ms]" />
      </div>
    </Page>
  );
}
