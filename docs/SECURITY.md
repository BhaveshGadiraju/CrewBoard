# Security boundaries

The public page reads no member data. Clients can never write to a table directly, and anonymous visitors can call no function. Never solve an access failure by disabling RLS. See the [policy matrix](DATABASE_SCHEMA.md), [Supabase RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security) and [SSR client guide](https://supabase.com/docs/guides/auth/server-side/creating-a-client).

## Before enabling accounts

- Require verified email and server-verified sessions on every protected request. Do not infer affiliation from a client claim. Use explicit callback allowlists, same-site cookies, HTTPS in production and fixed internal redirects. Supabase Auth throttles sign-in and signup. The database throttles posting, joining, applying, inviting, commenting and reporting per person. Return generic auth failures.
- Treat Server Actions as callable endpoints. Validate Zod input, enforce same-origin checks, derive identity from Auth, verify current membership and check the operation against the stored resource. Repeat protection in Postgres with grants, RLS USING and WITH CHECK, or tightly restricted transactions. Check direct Data API access as well as UI paths.
- Keep auth email and tokens out of profiles, notifications, logs, caches and Realtime payloads. Project only visible columns. Parameterize SQL, escape search filters, render discussion as plain React text and restrict external URLs to validated HTTPS. Avoid raw HTML. next.config.ts blocks framing. Add a nonce-based script policy before launch.
- Only NEXT_PUBLIC_ values are browser configuration. Never put a privileged key there, including a legacy service-role JWT. The anon key is public and depends on RLS. Leave SUPABASE_SERVICE_ROLE_KEY empty unless a trusted maintenance operation requires it. It bypasses RLS. Import only through lib/env/server.ts. Never serialize it to a component or use it for normal requests. Store secrets separately by environment. Rotate exposed credentials immediately, redeploy and review logs.

## Files and tests

Uploads are not enabled. These rules apply when they are.

Keep buckets private. Generate object IDs server-side under a task prefix. Check ownership on upload and current membership on download through storage.objects policies. Issue short-lived signed URLs only after authorization. Recheck ownership at finalization. Verify magic bytes, MIME type and size up to 10 MiB. Quarantine and scan before serving. Reject executable content and SVG. Serve PDF as a download. Re-encode avatars, strip metadata and allow images only. Remove orphaned files via Storage API.

Exercise anonymous, unrelated, suspended, member, applicant, contributor and owner identities. Test cross-community IDs, forged authors, ownership changes, status escalation, another recipient's inbox and expired file links. Verify suspension cuts off reads and writes. Race two approvals and check there is one outcome. Use isolated local fixtures only.
