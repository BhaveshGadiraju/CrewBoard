import Link from "next/link";
import { Logo } from "@/components/shared/figure";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-svh max-w-lg content-center justify-items-start gap-5 px-5">
      <Link href="/" className="text-primary">
        <Logo />
      </Link>
      <h1 className="font-display text-4xl font-semibold tracking-tight">
        There&rsquo;s nothing here
      </h1>
      <p className="text-muted">The address may be mistyped, or the page has moved.</p>
      <ButtonLink href="/">Go home</ButtonLink>
    </main>
  );
}
