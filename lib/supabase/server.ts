import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/env/public";

// Request-scoped data access. Callers must verify identity before authorizing actions.
export function createServerClient(accessToken: string) {
  const config = supabaseConfig();
  return createClient(config.NEXT_PUBLIC_SUPABASE_URL, config.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    accessToken: async () => accessToken,
  });
}
