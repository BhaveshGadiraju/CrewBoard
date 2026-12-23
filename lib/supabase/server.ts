import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "@/lib/env/public";
import type { Database } from "@/types/database";

// Cookie-backed client. Every query runs as the signed-in person, under RLS.
export async function createClient() {
  const config = supabaseConfig();
  const store = await cookies();
  return createServerClient<Database>(
    config.NEXT_PUBLIC_SUPABASE_URL,
    config.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(items) {
          try {
            for (const { name, value, options } of items) store.set(name, value, options);
          } catch {
            // Server Components cannot set cookies. proxy.ts refreshes the session instead.
          }
        },
      },
    },
  );
}
