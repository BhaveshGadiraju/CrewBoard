import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, supabaseConfig } from "@/lib/env/public";

const PUBLIC = ["/", "/login", "/signup", "/forgot-password", "/auth/confirm"];

// Refreshes the session cookie and turns anonymous visitors away early.
// Pages and actions still verify identity themselves.
export async function proxy(request: NextRequest) {
  if (!hasSupabase()) return NextResponse.next();
  const config = supabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    config.NEXT_PUBLIC_SUPABASE_URL,
    config.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(items) {
          for (const { name, value } of items) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of items) response.cookies.set(name, value, options);
        },
      },
    },
  );
  const { data } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  if (!data.user && !PUBLIC.includes(pathname)) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    const redirect = NextResponse.redirect(login);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/|icon|opengraph-image|robots.txt|favicon.ico).*)"],
};
