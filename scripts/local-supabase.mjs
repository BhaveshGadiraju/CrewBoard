import { execSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

/** Connects to the Supabase stack on this computer, and refuses anything else. */
export function localSupabase() {
  let output;
  try {
    output = execSync("npx supabase status -o json", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    throw new Error("Local Supabase isn't running. Start Docker, then run: npx supabase start");
  }
  const status = JSON.parse(output);
  if (!["127.0.0.1", "localhost"].includes(new URL(status.API_URL).hostname)) {
    throw new Error("This only runs against a local Supabase stack.");
  }
  const admin = createClient(
    status.API_URL,
    status.SECRET_KEY ?? status.SERVICE_ROLE_KEY,
    noSession,
  );

  /** Creates a confirmed account and returns a client signed in as that person. */
  async function person(email, password, profile = {}) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    const db = createClient(status.API_URL, status.PUBLISHABLE_KEY ?? status.ANON_KEY, noSession);
    const { error: signIn } = await db.auth.signInWithPassword({ email, password });
    if (signIn) throw signIn;
    const call = async (name, args) => {
      const result = await db.rpc(name, args);
      if (result.error)
        throw new Error(`${name}: ${result.error.message} ${result.error.details ?? ""}`);
      return result.data;
    };
    await call("save_profile", {
      p_name: email,
      p_headline: "",
      p_bio: "",
      p_skills: [],
      p_interests: [],
      p_links: [],
      ...profile,
    });
    return { id: data.user.id, db, call };
  }
  return { person, mailUrl: status.MAILPIT_URL ?? "http://127.0.0.1:54324" };
}
