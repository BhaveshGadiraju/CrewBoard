import { afterEach, expect, it, vi } from "vitest";
import { appUrl, supabaseConfig } from "../lib/env/public.ts";

afterEach(() => vi.unstubAllEnvs());

it("rejects an invalid app origin", () => {
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "file:///tmp");
  expect(appUrl).toThrow();
});

it("names invalid settings without printing submitted values", () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "invalid");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", " ");
  expect(supabaseConfig).toThrow(
    /^Missing or invalid configuration: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY$/,
  );
});

it("rejects credentials embedded in an origin", () => {
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://user@example.org");
  expect(appUrl).toThrow();
});
