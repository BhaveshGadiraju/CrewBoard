import "server-only";
import { z } from "zod";

export function serviceRoleKey() {
  const key = z.string().trim().min(1).safeParse(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!key.success) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
  return key.data;
}
