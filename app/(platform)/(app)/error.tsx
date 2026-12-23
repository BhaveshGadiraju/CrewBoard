"use client";

import { Empty } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Empty title="This page didn't load" action={<Button onClick={reset}>Try again</Button>}>
      Nothing you saved was lost. If it keeps happening, wait a minute before trying again.
    </Empty>
  );
}
