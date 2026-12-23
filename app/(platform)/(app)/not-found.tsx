import { Empty } from "@/components/shared/bits";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Empty
      title="We couldn't find that"
      action={<ButtonLink href="/explore">Explore requests</ButtonLink>}
    >
      It may have been removed, or it belongs to a community you haven&rsquo;t joined.
    </Empty>
  );
}
