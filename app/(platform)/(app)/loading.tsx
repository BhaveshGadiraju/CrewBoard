export default function Loading() {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">Loading</span>
      <div className="h-10 w-56 rounded-lg bg-border motion-safe:animate-pulse" />
      <div className="h-36 rounded-card bg-border/60 motion-safe:animate-pulse" />
      <div className="h-36 rounded-card bg-border/60 motion-safe:animate-pulse" />
    </div>
  );
}
