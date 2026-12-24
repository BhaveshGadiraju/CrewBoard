import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import { ROOM_COLORS } from "@/lib/rooms";
import { cn } from "@/lib/utils";

const COLORS = Object.values(ROOM_COLORS);

/** A community keeps one color. Its card grows into the sign on its own page. */
export function CommunitySign({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  let sum = 0;
  for (const char of id) sum = (sum * 31 + char.charCodeAt(0)) >>> 0;
  const style: CSSProperties & { "--room"?: string } = { "--room": COLORS[sum % COLORS.length] };
  return (
    <ViewTransition name={`community-${id}`} share="sign" default="none">
      <div style={style} className={cn("room rounded-card p-5 sm:p-7", className)}>
        {children}
      </div>
    </ViewTransition>
  );
}
