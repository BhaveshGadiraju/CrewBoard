import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const params = z.object({
  token_hash: z.string().min(1).max(200),
  type: z.enum(["email", "recovery"]),
});

// Email links land here. The destination is fixed, never taken from the link.
export async function GET(request: NextRequest) {
  const input = params.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (input.success) {
    const db = await createClient();
    const { error } = await db.auth.verifyOtp(input.data);
    if (!error) redirect(input.data.type === "recovery" ? "/reset-password" : "/onboarding");
  }
  redirect("/login?link=expired");
}
