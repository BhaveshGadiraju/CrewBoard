"use client";

import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/env/public";

export function createBrowserClient() {
  const config = supabaseConfig();
  return createClient(config.NEXT_PUBLIC_SUPABASE_URL, config.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
