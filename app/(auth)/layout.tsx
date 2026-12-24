import Link from "next/link";
import type { ReactNode } from "react";
import { Fireflies } from "@/components/motion/fireflies";
import { FrontDoor } from "@/components/motion/page";
import { CrewMark, Logo } from "@/components/shared/figure";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <FrontDoor>
      <div className="grid min-h-svh bg-background lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col px-5 py-6 sm:px-10">
          <header className="flex">
            <Link href="/" className="text-primary">
              <Logo />
            </Link>
          </header>
          <main className="mx-auto grid w-full max-w-sm flex-1 content-center gap-6 py-12">
            {children}
          </main>
        </div>
        <div className="hidden place-items-center bg-night lg:grid">
          <CrewMark className="w-3/5" />
        </div>
        <Fireflies />
      </div>
    </FrontDoor>
  );
}
