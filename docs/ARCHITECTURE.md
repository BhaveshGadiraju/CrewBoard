# Architecture

## Decisions for the first release

Use one Next.js App Router application and one Supabase project per environment. A single Postgres transaction can decide an application and add a contributor. Separate services would introduce partial failure between those writes.

A person has one profile and many memberships. Each task belongs to exactly one community. Start with approval by community admins until university verification rules are decided. A task owner approves applications or invites members. Interest is a private bookmark. Rewards are descriptive text only. Keep discussions private to participants.

Start with a deny-by-default migration. Reads use narrow SELECT grants filtered by RLS. All writes go through database functions, so clients hold no table write privileges and every multi-row change is one transaction. The cost is that new writes need a migration. The public root works without credentials. Defer session refresh and protected routes until authentication. Use Server Components for reads and Server Actions for writes. Introduce TanStack Query only for a measured need such as overlapping optimistic edits.

## Boundaries and flow

- Next.js, React and strict TypeScript live in app/. Route groups separate public auth from the protected platform. components/ui contains shadcn-style primitives, with Tailwind theme variables and Lucide icons. Forms use ActionForm in components/ui/form.tsx, which keeps typed input after errors, focuses the first invalid field and announces results. Share Zod contracts from lib/validations.
- The 3D house in components/house is the only part that uses three.js. It is imported in the browser after the page has loaded, only on the public page and Explore, and costs about 160 KB compressed there. It builds one room at a time so the page keeps responding, draws only while visible and lowers its sharpness on slow computers. The alternative was a flat picture, which could not show live requests as rooms. Removing it means deleting that folder and its two uses.
- A Server Component validates route and query parameters, verifies the session, scopes a Supabase JS query to the selected community, then renders only permitted fields. Never share personalized cache entries between requests. Use URL filters for navigation and component state for transient UI.
- A Server Action parses the submitted fields, verifies the actor and membership, checks resource ownership, then runs a user-scoped write under RLS. On success revalidate affected routes. Put multi-row transitions in one Postgres function and test concurrent decisions. See [contracts](API_SPEC.md).
- Postgres owns durable state. Private Supabase Storage objects have metadata in Postgres. Start with normal refetch after mutations. Add private Realtime subscriptions for inbox and discussion only when needed. Recheck visibility on refetch, unsubscribe on community changes and recover missed events from Postgres.

## Authentication boundary

lib/supabase/server.ts provides one cookie-backed client through @supabase/ssr. No Supabase client runs in the browser. proxy.ts refreshes the session and redirects anonymous visitors. Email links open /auth/confirm, which verifies a single-use token hash and works on a different device from sign-up. Verify identity with Supabase Auth getUser on protected reads and actions. Redirect anonymous page requests to login. Sign-out clears session cookies and private UI state. A route group or cookie alone grants no access.

## Delivery and growth

GitHub pull request → isolated Vercel preview → reviewed main branch → Vercel production. Point previews at non-production Supabase. Apply backward-compatible migrations first, deploy code, then remove obsolete fields in a later release. Roll back the web deployment independently and repair schema changes with forward migrations. Review errors by request ID without recording private content. Start with indexed cursor pagination and inspect query plans before adding caches, workers or separate services.
