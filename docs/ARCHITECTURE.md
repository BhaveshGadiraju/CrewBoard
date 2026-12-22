# Architecture

## Decisions for the first release

Use one Next.js App Router application and one Supabase project per environment. A single Postgres transaction can decide an application and add a contributor. Separate services would introduce partial failure between those writes.

A person has one profile and many memberships. Each task belongs to exactly one community. Start with approval by community admins until university verification rules are decided. A task owner approves applications or invites members. Interest is a private bookmark. Rewards are descriptive text only. Keep discussions private to participants.

Start with a deny-by-default migration. Add narrow grants and policies with each feature and its isolation tests. The public root works without credentials. Defer session refresh and protected routes until authentication. Use Server Components for reads and Server Actions for writes. Introduce TanStack Query only for a measured need such as overlapping optimistic edits.

## Boundaries and flow

- Next.js, React and strict TypeScript live in app/. Route groups separate public auth from the protected platform. components/ui contains shadcn-style primitives, with Tailwind theme variables and Lucide icons. Move interactive forms into small client components with React Hook Form. Share Zod contracts from lib/validations.
- A Server Component validates route and query parameters, verifies the session, scopes a Supabase JS query to the selected community, then renders only permitted fields. Never share personalized cache entries between requests. Use URL filters for navigation and component state for transient UI.
- A Server Action parses the submitted fields, verifies the actor and membership, checks resource ownership, then runs a user-scoped write under RLS. On success revalidate affected routes. Put multi-row transitions in one Postgres function and test concurrent decisions. See [contracts](API_SPEC.md).
- Postgres owns durable state. Private Supabase Storage objects have metadata in Postgres. Start with normal refetch after mutations. Add private Realtime subscriptions for inbox and discussion only when needed. Recheck visibility on refetch, unsubscribe on community changes and recover missed events from Postgres.

## Authentication boundary

Today the browser factory is stateless. The server factory accepts a previously verified user access token for database requests only. Neither establishes a session. No protected page exists.

For phase two add @supabase/ssr for cookie-backed clients, replacing the stateless factories. Start with email and password plus email confirmation. Exchange the callback code for a session, refresh cookies in Next.js proxy and propagate updates to the request and response. Verify identity with Supabase Auth getUser on protected reads and actions. Redirect anonymous page requests to login. Sign-out clears session cookies and private UI state. A route group or cookie alone grants no access.

## Delivery and growth

GitHub pull request → isolated Vercel preview → reviewed main branch → Vercel production. Point previews at non-production Supabase. Apply backward-compatible migrations first, deploy code, then remove obsolete fields in a later release. Roll back the web deployment independently and repair schema changes with forward migrations. Review errors by request ID without recording private content. Start with indexed cursor pagination and inspect query plans before adding caches, workers or separate services.
